# Setup_v2.py: same as Setup.py, with the changes found while testing the real board:
#   LEDs on GP10 / GP11 / GP12 (red / blue / yellow), DFPlayer RX on GP8 (through 1k),
#   360-degree treat servo (spin 1250 us for 0.5 s, then stop),
#   WiFi check uses wlan.isconnected() (no WiFi: red flashes 3 times, then button-only mode),
#   colour number limited to 0-2,
#   and the web app is served by the Pico itself: copy Backend/www to the Pico with
#   upload_to_pico.py, then open http://<Pico IP>/ on a phone on the same WiFi.
from machine import Pin, PWM, UART
import network, socket, time, os

# ---------- Settings ----------
# Personal hotspot
SSID = "Car"
PASSWORD = "carltadross"

MAX_TREATS = 5
DAY_SECONDS = 24 * 60 * 60
VOLUME = 20            # 0-30
LED_ON_MS = 1500       # how long a colour stays lit after a sound

# ---------- DFPlayer Mini (UART1) ----------
uart = UART(1, baudrate=9600, tx=Pin(8), rx=Pin(5))   # GP8 -> 1k -> DFPlayer RX, GP5 <- DFPlayer TX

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
colours = [Pin(p, Pin.OUT) for p in (10, 11, 12)]   # red GP10, blue GP11, yellow GP12
led_off_at = [None] * 3

def light(i):
    colours[i].on()
    led_off_at[i] = time.ticks_add(time.ticks_ms(), LED_ON_MS)

def update_leds():
    now = time.ticks_ms()
    for i in range(3):
        if led_off_at[i] is not None and time.ticks_diff(now, led_off_at[i]) >= 0:
            colours[i].off()
            led_off_at[i] = None

# ---------- Servo (360-degree type: the signal sets speed, not position) ----------
servo = PWM(Pin(26))
servo.freq(50)

SPIN_US = 1250        # speed and direction: 1500 = stop, lower = one way, higher = the other way
SPIN_SECONDS = 0.5    # how long one treat spin lasts

def servo_stop():
    servo.duty_u16(0)     # no signal: the servo stands still

def dispense():
    servo.duty_u16(int(SPIN_US / 20000 * 65535))
    time.sleep(SPIN_SECONDS)
    servo_stop()

treats_today = 0
window_start = time.time()

def try_dispense():
    global treats_today, window_start
    now = time.time()
    if now - window_start >= DAY_SECONDS:
        treats_today = 0
        window_start = now
    if treats_today < MAX_TREATS:
        treats_today += 1
        dispense()
        return True
    return False

HARD_MAX = 50

def set_limit(n):
    global MAX_TREATS
    MAX_TREATS = max(0, min(HARD_MAX, n)) 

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
                if not try_dispense():
                    for i in range(3):
                        light(i)    # all colours flash when the limit is hit
    else:
        btn_down = False

# ---------- Startup ----------
servo_stop()
time.sleep(1)
set_volume(VOLUME)

import rp2
rp2.country("CA")

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.config(pm=0xa11140)   # no wifi power saving
wlan.connect(SSID, PASSWORD)

waited = 0
while wlan.status() != 3 and wlan.status() >= 0 and waited < 40:
    time.sleep(1)
    waited += 1

srv = None
if wlan.isconnected():
    print("Pico IP:", wlan.ifconfig()[0])
    srv = socket.socket()
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("0.0.0.0", 80))
    srv.listen(5)   # a browser loading the app asks for several files at once
    srv.settimeout(0.05)
else:
    print("WiFi failed, running with the treat button only")
    
def flash(times, colour=None):
    for j in range(times):
        pins = colours if colour is None else [colours[colour]]
        for p in pins:
            p.on()
        time.sleep_ms(250)
        for p in pins:
            p.off()
        time.sleep_ms(250)
if wlan.isconnected():
    flash(3) #colours flash 3 times meaning connected to wifi
else:
    flash(3, 0)   # red flashes 3 times: no WiFi, the treat button still works

# ---------- Web server ----------
def respond(conn, code, body):
    conn.send(
        "HTTP/1.1 " + code + "\r\n"
        "Content-Type: application/json\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Connection: close\r\n\r\n" + body
    )

def parse_query(q):
    params = {}
    for pair in q.split("&"):
        if "=" in pair:
            k, v = pair.split("=", 1)
            params[k] = v
    return params

# ---------- The web app, stored on the Pico in /www ----------
# Open http://<Pico IP>/ on a phone on the same WiFi. Text files are stored gzipped (name.gz).
TYPES = {"html": "text/html", "js": "application/javascript", "css": "text/css",
         "svg": "image/svg+xml", "png": "image/png", "ico": "image/x-icon"}
file_buf = bytearray(1024)

def send_file(conn, path):
    if path == "/":
        path = "/index.html"
    if ".." in path:
        respond(conn, "404 Not Found", '{"error":"not found"}')
        return
    name, gz = "/www" + path + ".gz", True
    try:
        size = os.stat(name)[6]
    except OSError:
        name, gz = "/www" + path, False
        try:
            size = os.stat(name)[6]
        except OSError:
            respond(conn, "404 Not Found", '{"error":"not found"}')
            return
    kind = TYPES.get(path.rsplit(".", 1)[-1], "application/octet-stream")
    head = "HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %d\r\n" % (kind, size)
    if gz:
        head += "Content-Encoding: gzip\r\n"
    if path.startswith("/assets/"):
        head += "Cache-Control: max-age=604800\r\n"   # these names change on every build
    else:
        head += "Cache-Control: no-cache\r\n"
    conn.settimeout(5)
    conn.write(head + "Connection: close\r\n\r\n")
    mv = memoryview(file_buf)
    with open(name, "rb") as f:
        while True:
            n = f.readinto(file_buf)
            if not n:
                break
            conn.write(mv[:n])

def handle(conn):
    try:
        conn.settimeout(1)
        req = conn.recv(1024).decode()
        parts = req.split("\r\n")[0].split(" ")
        target = parts[1] if len(parts) > 1 else "/"
        path, _, q = target.partition("?")
        params = parse_query(q)

        if path == "/play":
            track = int(params.get("track", "0"))
            if track < 1:
                respond(conn, "400 Bad Request", '{"error":"track must be 1 or more"}')
            else:
                colour = int(params.get("colour", str((track - 1) % 3 + 1))) - 1
                colour = max(0, min(2, colour))   # only 3 colours: 0, 1, 2
                play(track)
                light(colour)
                respond(conn, "200 OK", '{"ok":true,"track":%d,"colour":%d}' % (track, colour + 1))
        elif path == "/treat":
            if try_dispense():
                respond(conn, "200 OK", '{"ok":true,"used":%d,"max":%d}' % (treats_today, MAX_TREATS))
            else:
                respond(conn, "200 OK", '{"ok":false,"reason":"daily limit reached"}')
        elif path == "/volume":
            set_volume(int(params.get("v", str(VOLUME))))
            respond(conn, "200 OK", '{"ok":true}')
        elif path == "/stop":
            stop()
            respond(conn, "200 OK", '{"ok":true}')
        elif path == "/status":
            respond(conn, "200 OK", '{"treats_used":%d,"treats_max":%d}' % (treats_today, MAX_TREATS))
        else:
            send_file(conn, path)          # the app's own files (index.html, scripts, pictures)
    except Exception as e:
        try:
            respond(conn, "400 Bad Request", '{"error":"bad request"}')
        except Exception:
            pass
    finally:
        conn.close()

# ---------- Main loop ----------
while True:
    if srv:
        try:
            conn, addr = srv.accept()
            handle(conn)
        except OSError:
            pass            # no request this time
    update_leds()
    check_button()
    time.sleep_ms(10)
    
