from machine import Pin, PWM, UART
from micropython import const
import bluetooth, json, time

# ---------- Settings ----------
DEVICE_NAME = "interactive-dog-mat"
DEFAULT_MAX_TREATS = 5
DAY_SECONDS = 24 * 60 * 60
VOLUME = 20            # 0-30
LED_ON_MS = 1500       # how long a colour stays lit after a sound

# ---------- DFPlayer Mini (UART1) ----------
uart = UART(1, baudrate=9600, tx=Pin(4), rx=Pin(5))

def df_cmd(cmd, p1=0, p2=0):
    frame = [0xFF, 0x06, cmd, 0x00, p1, p2]
    checksum = -sum(frame) & 0xFFFF
    uart.write(bytes([0x7E] + frame + [checksum >> 8, checksum & 0xFF, 0xEF]))

def play(track):
    df_cmd(0x03, track >> 8, track & 0xFF)

def stop():
    df_cmd(0x16)

def set_volume(v):
    df_cmd(0x06, 0, max(0, min(30, v)))

# ---------- Colour LED groups (each pin drives a transistor base) ----------

#COLOR_PINS 12 = stakeholder
COLOUR_PINS = (7, 8, 11, 12)
colours = [Pin(p, Pin.OUT) for p in COLOUR_PINS]
led_off_at = [None] * len(colours)
active_feature = None
LIGHT_INDEX = 2        # LED group used by the app's LIGHT button
light_on = False

def set_all_leds(state):
    global light_on
    light_on = False
    for i, p in enumerate(colours):
        p.value(1 if state else 0)
        led_off_at[i] = None

def pulse_led(i, duration_ms=LED_ON_MS):
    colours[i].on()
    led_off_at[i] = time.ticks_add(time.ticks_ms(), duration_ms)

def light(i):
    pulse_led(i, LED_ON_MS)

def update_leds():
    now = time.ticks_ms()
    for i in range(len(colours)):
        if active_feature == i + 1:
            colours[i].on()
            continue
        if led_off_at[i] is not None and time.ticks_diff(now, led_off_at[i]) >= 0:
            colours[i].value(1 if (i == LIGHT_INDEX and light_on) else 0)
            led_off_at[i] = None

def flash(times, colour=None):
    for _ in range(times):
        pins = colours if colour is None else [colours[colour]]
        for p in pins:
            p.on()
        time.sleep_ms(250)
        for p in pins:
            p.off()
        time.sleep_ms(250)

def activate_feature(btn_num, track=None):
    global active_feature
    idx = btn_num - 1
    if active_feature == btn_num:
        stop()
        colours[idx].off()
        led_off_at[idx] = None
        active_feature = None
        return False

    stop()
    set_all_leds(False)
    active_feature = btn_num
    colours[idx].on()
    led_off_at[idx] = None
    play(track if track is not None else btn_num)
    return True

def stop_all_features():
    global active_feature
    stop()
    active_feature = None
    set_all_leds(False)

# ---------- Servo & Daily Treat Limit----------
servo = PWM(Pin(26))
servo.freq(50)

def angle(a):
    pulse = 500 + (2500 - 500) * a / 180
    servo.duty_u16(int(pulse / 20000 * 65535))

def dispense():
    angle(45)
    time.sleep(0.75)
    angle(0)

max_treats = DEFAULT_MAX_TREATS
treats_today = 0
window_start = time.time()

def refresh_treat_window():
    global treats_today, window_start
    now = time.time()

    if now - window_start >= DAY_SECONDS:
        treats_today = 0
        window_start = now

def try_dispense():
    global treats_today
    refresh_treat_window()

    if treats_today < max_treats:
        treats_today += 1
        dispense()
        return True
    for i in range(len(colours)):
        if active_feature != i + 1:
            pulse_led(i, 600)
    return False

# ---------- Treat button (optional, works alongside the app) ----------
treat_button = Pin(17, Pin.IN, Pin.PULL_UP)
btn_down = False

def check_button():
    global btn_down
    if treat_button.value() == 0:
        if not btn_down:
            time.sleep_ms(30)
            if treat_button.value() == 0:
                btn_down = True
                ok = try_dispense()
                if not ok:
                    for i in range(len(colours)):
                        light(i)    # all colours flash when the limit is hit
                reply({"cmd": "treat", "ok": ok, "used": treats_today, "max": max_treats})
    else:
        btn_down = False


# ---------- Bluetooth LE - Nordic UART Service----------
_IRQ_CENTRAL_CONNECT = const(1)
_IRQ_CENTRAL_DISCONNECT = const(2)
_IRQ_GATTS_WRITE = const(3)

_FLAG_WRITE_NO_RESPONSE = const(0x0004)
_FLAG_WRITE = const(0x0008)
_FLAG_NOTIFY = const(0x0010)

SERVICE_UUID = bluetooth.UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E")
RX_CHAR = (
    bluetooth.UUID("6E400002-B5A3-F393-E0A9-E50E24DCCA9E"),
    _FLAG_WRITE | _FLAG_WRITE_NO_RESPONSE,
)
TX_CHAR = (
    bluetooth.UUID("6E400003-B5A3-F393-E0A9-E50E24DCCA9E"),
    _FLAG_NOTIFY,
)

def adv_field(kind, value):
    return bytes([len(value) + 1, kind]) + value

ADV_DATA = adv_field(0x01, b"\x06") + adv_field(0x09, DEVICE_NAME.encode())
RESP_DATA = adv_field(0x07, bytes(SERVICE_UUID))

conn = None
commands = []

def advertise():
    ble.gap_advertise(100000, adv_data=ADV_DATA, resp_data=RESP_DATA)

def ble_irq(event, data):
    global conn
    if event == _IRQ_CENTRAL_CONNECT:
        conn = data[0]
        print("Connected:", conn)
    elif event == _IRQ_CENTRAL_DISCONNECT:
        conn = None
        commands.clear()
        print("Disconnected -> re-advertising")
        advertise()
    elif event == _IRQ_GATTS_WRITE:
        if data[1] == rx_handle:
            commands.append(ble.gatts_read(rx_handle))

def reply(data):
    handle = conn
    if handle is None:
        return
    msg = (json.dumps(data) + "\n").encode()
    try:
        for i in range(0, len(msg), 20):
            ble.gatts_notify(handle, tx_handle, msg[i:i + 20])
            time.sleep_ms(10)
    except OSError as e:
        print("notify failed:", e)

def handle_command(raw):
    global max_treats, treats_today, window_start, light_on
    name = ""
    try:
        parts = raw.decode().strip().split(":")
        name = parts[0]

        if name == "toggle":
            btn_num = int(parts[1])
            if not 1 <= btn_num <= 4:
                raise ValueError("button must be 1..4")
            track = int(parts[2]) if len(parts) > 2 and parts[2] else btn_num
            active = activate_feature(btn_num, track)
            reply({
                "cmd": name,
                "ok": True,
                "button": btn_num,
                "active": active,
                "active_feature": active_feature,
            })
        elif name == "treat":
            ok = try_dispense()
            reply({
                "cmd": name,
                "ok": ok,
                "used": treats_today,
                "max": max_treats,
            })
        elif name == "set_limit":
            new_limit = max(0, min(50, int(parts[1])))
            max_treats = new_limit
            reply({
                "cmd": name,
                "ok": True,
                "used": treats_today,
                "max": max_treats,
                "disabled": treats_today >= max_treats,
            })
        elif name == "volume":
            set_volume(int(parts[1]))
            reply({"cmd": name, "ok": True})
        elif name == "stop":
            stop_all_features()
            reply({"cmd": name, "ok": True, "active_feature": None})
        elif name == "status":
            refresh_treat_window()
            reply({
                "cmd": name,
                "ok": True,
                "used": treats_today,
                "max": max_treats,
                "disabled": treats_today >= max_treats,
                "active_feature": active_feature,
            })
        elif name == "light":
            light_on = int(parts[1]) == 1
            led_off_at[LIGHT_INDEX] = None
            colours[LIGHT_INDEX].value(1 if light_on else 0)
            reply({"cmd": name, "ok": True})
        elif name == "reset":
            treats_today = 0
            window_start = time.time()
            reply({"cmd": name, "ok": True, "used": 0, "max": max_treats})
        
        else:
            reply({"cmd": name, "ok": False, "error": "unknown command"})
    except Exception as e:
        print("bad command:", e)
        reply({"cmd": name, "ok": False, "error": "bad request"})

# ---------- Startup ----------
angle(0)
time.sleep(1)
set_volume(VOLUME)


ble = bluetooth.BLE()
ble.active(True)
ble.config(gap_name=DEVICE_NAME)
ble.irq(ble_irq)
((rx_handle, tx_handle),) = ble.gatts_register_services(
    ((SERVICE_UUID, (RX_CHAR, TX_CHAR)),)
)
advertise()
print("Bluetooth ready:", DEVICE_NAME)
flash(3)


# ---------- Unused Web server (kept for reference) ----------
# def respond(client, code, body):
#     client.send(
#         "HTTP/1.1 " + code + "\r\n"
#         "Content-Type: application/json\r\n"
#         "Access-Control-Allow-Origin: *\r\n"
#         "Connection: close\r\n\r\n" + body
#     )

# ---------- Main loop ----------
while True:
    if commands:
        handle_command(commands.pop(0))

    update_leds()
    check_button()
    time.sleep_ms(10)