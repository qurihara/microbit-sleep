// Nordic UART Service over Web Bluetooth for BBC micro:bit.

const UART_SERVICE_UUID   = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const UART_TX_CHAR_UUID   = "6e400003-b5a3-f393-e0a9-e50e24dcca9e"; // micro:bit -> PC (notify)
const UART_RX_CHAR_UUID   = "6e400002-b5a3-f393-e0a9-e50e24dcca9e"; // PC -> micro:bit (write)

class MicrobitBLE {
  constructor() {
    this.device = null;
    this.server = null;
    this.txChar = null;
    this.rxChar = null;
    this._buffer = "";
    this._decoder = new TextDecoder();
    this._lineHandlers = [];
    this._stateHandlers = [];
  }

  onLine(fn)  { this._lineHandlers.push(fn); }
  onState(fn) { this._stateHandlers.push(fn); }

  _emitState(state) {
    for (const h of this._stateHandlers) h(state);
  }

  async connect() {
    if (!navigator.bluetooth) {
      throw new Error("このブラウザは Web Bluetooth に未対応です");
    }
    this._emitState("requesting");
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: "BBC micro:bit" }],
      optionalServices: [UART_SERVICE_UUID],
    });
    this.device.addEventListener("gattserverdisconnected", () => {
      this._emitState("disconnected");
    });

    this._emitState("connecting");
    this.server = await this.device.gatt.connect();
    const service = await this.server.getPrimaryService(UART_SERVICE_UUID);
    this.txChar = await service.getCharacteristic(UART_TX_CHAR_UUID);
    this.rxChar = await service.getCharacteristic(UART_RX_CHAR_UUID);

    this.txChar.addEventListener("characteristicvaluechanged", (e) => {
      const chunk = this._decoder.decode(e.target.value);
      this._buffer += chunk;
      let idx;
      while ((idx = this._buffer.indexOf("\n")) >= 0) {
        const line = this._buffer.slice(0, idx).replace(/\r$/, "");
        this._buffer = this._buffer.slice(idx + 1);
        if (line.length > 0) {
          for (const h of this._lineHandlers) h(line);
        }
      }
    });
    await this.txChar.startNotifications();
    this._emitState("connected");
  }

  async disconnect() {
    if (this.device && this.device.gatt && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this._emitState("disconnected");
  }

  isConnected() {
    return !!(this.device && this.device.gatt && this.device.gatt.connected);
  }
}

window.MicrobitBLE = MicrobitBLE;
