"""Copy the web app (Backend/www) and Setup_v2.py onto the Pico W, from a computer.

Needs Python 3 and pyserial (pip install pyserial). Close Thonny first (it holds the port).

    python upload_to_pico.py COM3            (Windows; on a Mac it looks like /dev/tty.usbmodem1101)

What it does:
- puts the app files in /www on the Pico: html / js / css / svg gzipped (name.gz), pictures as they are
- checks every file on the Pico by size and SHA-256
- writes Setup_v2.py as /main.py, keeping the WiFi name and password lines of the Pico's
  current main.py (add --use-file-wifi to use the ones in Setup_v2.py instead)
- the first time, saves the Pico's old main.py as /main_old.py
Then restart the Pico (unplug it, or Ctrl-D in Thonny) and open http://<Pico IP>/ on a phone
on the same WiFi. The Pico prints its IP at start-up.

To change the app: build it (cd app, npm run build) and copy app/dist into Backend/www.
"""
import sys, os, time, gzip, hashlib, binascii
import serial

HERE = os.path.dirname(os.path.abspath(__file__))
WWW = os.path.join(HERE, "www")
PROGRAM = os.path.join(HERE, "Setup_v2.py")


class Raw:
    """MicroPython raw REPL over the USB serial port."""

    def __init__(self, port):
        self.s = serial.Serial(port, 115200, timeout=0.2)
        self.s.write(b"\r\x03\x03"); time.sleep(0.3); self.s.read(100000)
        self.s.write(b"\r\x01")
        buf, t0 = b"", time.time()
        while b"raw REPL; CTRL-B to exit\r\n>" not in buf and time.time() - t0 < 5:
            buf += self.s.read(1000)
        if b"raw REPL" not in buf:
            raise SystemExit("could not talk to the Pico (is Thonny still open?)")

    def run(self, code, timeout=30):
        data = code.encode()
        for i in range(0, len(data), 256):
            self.s.write(data[i:i + 256]); time.sleep(0.01)
        self.s.write(b"\x04")
        out, t0 = b"", time.time()
        while time.time() - t0 < timeout:
            out += self.s.read(4000)
            if out.count(b"\x04") >= 2 and out.endswith(b">"):
                break
        if not out.startswith(b"OK"):
            raise SystemExit("the Pico did not accept the code: %r" % out[:200])
        text, _, err = out[2:].partition(b"\x04")
        err = err.rstrip(b"\x04>").strip()
        if err:
            raise SystemExit("error on the Pico: " + err.decode(errors="replace"))
        return text.decode(errors="replace").strip()

    def close(self):
        self.s.write(b"\x02"); self.s.close()


def put(r, data, dest):
    r.run("f = open(%r, 'wb')" % dest)
    for i in range(0, len(data), 3000):
        b64 = binascii.b2a_base64(data[i:i + 3000], newline=False).decode()
        r.run("f.write(ubinascii.a2b_base64(%r))" % b64)
    r.run("f.close()")
    got = r.run("h = hashlib.sha256()\n"
                "with open(%r, 'rb') as g:\n"
                "    while True:\n"
                "        c = g.read(1024)\n"
                "        if not c: break\n"
                "        h.update(c)\n"
                "print(os.stat(%r)[6], ubinascii.hexlify(h.digest()).decode())" % (dest, dest))
    size, digest = got.split()
    ok = int(size) == len(data) and digest == hashlib.sha256(data).hexdigest()
    print("  %-40s %7d bytes  %s" % (dest, len(data), "OK" if ok else "MISMATCH"))
    if not ok:
        raise SystemExit("file check failed: " + dest)


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    port = sys.argv[1]
    use_file_wifi = "--use-file-wifi" in sys.argv
    r = Raw(port)
    r.run("import os, ubinascii, hashlib")
    r.run("def rm(p):\n"
          "    try:\n"
          "        st = os.stat(p)\n"
          "    except OSError:\n"
          "        return\n"
          "    if st[0] & 0x4000:\n"
          "        for n in os.listdir(p): rm(p + '/' + n)\n"
          "        os.rmdir(p)\n"
          "    else:\n"
          "        os.remove(p)\n"
          "rm('/www')\n"
          "os.mkdir('/www')")
    print("app files:")
    for root, dirs, names in os.walk(WWW):
        rel_dir = os.path.relpath(root, WWW).replace(os.sep, "/")
        if rel_dir != ".":
            r.run("os.mkdir(%r)" % ("/www/" + rel_dir))
        for n in sorted(names):
            src = os.path.join(root, n)
            rel = os.path.relpath(src, WWW).replace(os.sep, "/")
            data = open(src, "rb").read()
            if n.rsplit(".", 1)[-1] in ("html", "js", "css", "svg"):
                data = gzip.compress(data, compresslevel=9, mtime=0)
                rel += ".gz"
            put(r, data, "/www/" + rel)

    print("program:")
    prog = open(PROGRAM, "rb").read().replace(b"\r\n", b"\n")
    put(r, prog, "/main_new.py")
    print(r.run(
        "files = os.listdir('/')\n"
        "ssid = pw = None\n"
        "if 'main.py' in files:\n"
        "    if 'main_old.py' not in files:\n"
        "        with open('/main.py') as a, open('/main_old.py', 'w') as b:\n"
        "            b.write(a.read())\n"
        "        print('old main.py saved as main_old.py')\n"
        "    with open('/main.py') as f:\n"
        "        for line in f:\n"
        "            s = line.rstrip()\n"
        "            if ssid is None and s.startswith('SSID') and '=' in s: ssid = s\n"
        "            if pw is None and s.startswith('PASSWORD') and '=' in s: pw = s\n"
        "lines = open('/main_new.py').read().split(chr(10))\n"
        "keep = ssid and pw and not %r\n"
        "if keep:\n"
        "    lines = [ssid if l.startswith('SSID') else pw if l.startswith('PASSWORD') else l for l in lines]\n"
        "t = chr(10).join(lines)\n"
        "compile(t, 'main.py', 'exec')\n"
        "with open('/main.py', 'w') as f:\n"
        "    f.write(t)\n"
        "os.remove('/main_new.py')\n"
        "st = os.statvfs('/')\n"
        "print('main.py written; WiFi lines from', 'the Pico' if keep else 'Setup_v2.py',"
        " '- storage left %%d KB' %% (st[0] * st[3] // 1024))" % use_file_wifi))
    r.close()
    print("done: restart the Pico, then open http://<Pico IP>/ on a phone on the same WiFi")


if __name__ == "__main__":
    main()
