const DEVICE_NAME = "interactive-dog-mat";
const SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const RX_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e"; // app -> Pico
const TX_UUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e"; // Pico -> app
 
let device = null;
let rxChar = null;
let buffer = "";
let queue = Promise.resolve();
const messageListeners = new Set();
const disconnectListeners = new Set();
 
function handleNotify(event) {
  buffer += new TextDecoder().decode(event.target.value);
  const lines = buffer.split("\n");
  buffer = lines.pop(); // keep the unfinished part for the next packet
  for (const line of lines) {
    try {
      const data = JSON.parse(line);
      messageListeners.forEach((fn) => fn(data));
    } catch {
      console.warn("Invalid message from Pico:", line);
    }
  }
}
 
function handleDisconnect() {
  rxChar = null;
  buffer = "";
  disconnectListeners.forEach((fn) => fn());
}
 
// Must be called from a click handler (browser rule).
// Returns false if the user closes the device list without choosing.
export async function connect() {
  if (!navigator.bluetooth) {
    throw new Error("This browser does not support Web Bluetooth");
  }
  let selected;
  try {
    selected = await navigator.bluetooth.requestDevice({
      filters: [{ name: DEVICE_NAME }],
      optionalServices: [SERVICE_UUID],
    });
  } catch (error) {
    if (error.name === "NotFoundError" && /cancel/i.test(error.message)) {
      return false;
    }
    throw error;
  }
  device?.removeEventListener("gattserverdisconnected", handleDisconnect);
  device = selected;
  device.addEventListener("gattserverdisconnected", handleDisconnect);
 
  try {
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(SERVICE_UUID);
    const tx = await service.getCharacteristic(TX_UUID);
    tx.addEventListener("characteristicvaluechanged", handleNotify);
    await tx.startNotifications();
    rxChar = await service.getCharacteristic(RX_UUID);
  } catch (error) {
    // a failed attempt is reported by the error, not as a disconnect
    device.removeEventListener("gattserverdisconnected", handleDisconnect);
    device.gatt.disconnect();
    rxChar = null;
    throw error;
  }
  return true;
}
 
export function disconnect() {
  device?.gatt.disconnect();
}
 
// Examples: send("play:1"), send("treat"), send("volume:15")
export function send(command) {
  const job = queue.then(async () => {
    if (!rxChar) throw new Error("Not Connected");
    await rxChar.writeValueWithResponse(new TextEncoder().encode(command));
  });
  queue = job.catch(() => {}); // one failure must not block later commands
  return job;
}
 
export function onMessage(fn) {
  messageListeners.add(fn);
  return () => messageListeners.delete(fn);
}
 
export function onDisconnect(fn) {
  disconnectListeners.add(fn);
  return () => disconnectListeners.delete(fn);
}
 