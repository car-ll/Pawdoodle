import machine
import rp2
import sys
from machine import Pin, PWM, UART
import time
import network
import socket
from time import sleep
from picozero import pico_temp_sensor, pico_led

'''
# --- Settings ---
MAX_TREATS = 5
SECONDS = 60 * 60 * 24
VOLUME = 20          # should be0-30

# --- DFPlayer Mini (UART1) ---
uart = UART(1, baudrate=9600, tx=Pin(4), rx=Pin(5))

def df_cmd(cmd, p1=0, p2=0):
    frame = [0xFF, 0x06, cmd, 0x00, p1, p2]
    checksum = -sum(frame) & 0xFFFF
    uart.write(bytes([0x7E] + frame + [checksum >> 8, checksum & 0xFF, 0xEF]))

def play(track):
    df_cmd(0x03, 0, track)

def set_volume(v):
    df_cmd(0x06, 0, v)

# --- Servo ---#
servo = PWM(Pin(26))
servo.freq(50)

def angle(a):
    pulse = 500 + (2500 - 500) * a / 180
    servo.duty_u16(int(pulse / 20000 * 65535))

def dispense():
    angle(45)
    time.sleep(0.75)
    angle(0)

# --- Buttons and LEDs ---
sound_buttons = [Pin(p, Pin.IN, Pin.PULL_UP) for p in (6, 9, 12, 14)]
leds = [Pin(p, Pin.OUT) for p in (7, 8, 11, 15)]
treat_button = Pin(17, Pin.IN, Pin.PULL_UP)

def pressed(btn):
    if btn.value() == 0:
        time.sleep_ms(30)
        if btn.value() == 0:
            return True
    return False

def wait_release(btn):
    while btn.value() == 0:
        time.sleep_ms(10)

def blink_all():
    for _ in range(3):
        for l in leds:
            l.on()
        time.sleep_ms(150)
        for l in leds:
            l.off()
        time.sleep_ms(150)

# --- Daily treat limit ---
treats_tdy = 0
start = time.time()

def try_dispense():
    global treats_tdy, start
    now = time.time()
    if now - start >= SECONDS:
        treats_tdy = 0
        start = now

    if treats_tdy < MAX_TREATS:
        treats_tdy += 1
        print(treats_tdy, '/', MAX_TREATS)
        dispense()
    else:
        print("Daily treat limit reached")
        blink_all()

# --- Startup ---
angle(0)
time.sleep(1)        # let the DFPlayer boot
set_volume(VOLUME)
'''
'''
# --- Main loop ---
while True:
    for i, btn in enumerate(sound_buttons):
        if pressed(btn):
            leds[i].on()
            play(i + 1)
            wait_release(btn)
            leds[i].off()
    if pressed(treat_button):
        try_dispense()
        wait_release(treat_button)
    time.sleep_ms(10)
'''
'''
ssid = 'car'
password = 'carltadross'

def connect():
    #Connect to WLAN
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(ssid, password)
    
    while wlan.isconnected() == False:
        print('Waiting for connection...')
        sleep(1)
        
    if not wlan.isconnected():
        print('Wifi \connection has failed')
    else:
        print('connected')
        
        
    print(wlan.ifconfig())


connect()'''
from machine import Pin, PWM
import time

servo = PWM(Pin(26))
servo.freq(50)

def angle(a):
    pulse = 500 + (2500 - 500) * a / 180
    servo.duty_u16(int(pulse / 20000 * 65535))



from machine import Pin, UART
import time

uart = UART(1, baudrate=9600, tx=Pin(4), rx=Pin(5))

def df_cmd(cmd, p1=0, p2=0):
    frame = [0xFF, 0x06, cmd, 0x00, p1, p2]
    checksum = -sum(frame) & 0xFFFF
    uart.write(bytes([0x7E] + frame + [checksum >> 8, checksum & 0xFF, 0xEF]))

def play(track):
    df_cmd(0x03, 0, track)
    print("Playing sound")

def set_volume(v):
    df_cmd(0x06, 0, v)

time.sleep(1)
set_volume(15)
play(1)
time.sleep(3)
play(2)

from machine import Pin
import time

led = Pin(8, Pin.OUT)
led.on()
led.off()

