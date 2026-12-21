/**
 * Abstraction over the 3 supported messaging APIs (WindowProxy, MessagePort,
 * and WebSocket). You can both send and add listeners to receive objects.
 */
export class MessagingProxy<Msg extends object> {
  protected readonly underlyingWinProxy: WindowProxy | null;
  protected readonly underlyingMsgPort: MessagePort | null;
  protected readonly underlyingSocket: WebSocket | null;

  protected constructor(
    w: WindowProxy | null,
    p: MessagePort | null,
    s: WebSocket | null
  ) {
    this.underlyingWinProxy = w;
    this.underlyingMsgPort = p;
    this.underlyingSocket = s;
  }

  static overWindowProxy<T extends object>(proxy: WindowProxy) {
    return new MessagingProxy<T>(proxy, null, null);
  }

  static overMessagePort<T extends object>(port: MessagePort) {
    return new MessagingProxy<T>(null, port, null);
  }

  static overWebSocket<T extends object>(socket: WebSocket) {
    return new MessagingProxy<T>(null, null, socket);
  }

  public sendMsg(msg: Msg, origin: string) {
    if (this.underlyingWinProxy != null) {
      this.underlyingWinProxy.postMessage(msg, origin);
    } else if (this.underlyingMsgPort != null) {
      this.underlyingMsgPort.postMessage(msg);
    } else if (this.underlyingSocket != null) {
      this.underlyingSocket.send(JSON.stringify(msg));
    }
  }

  public attachRecvListener(f: (e: MessageEvent<Msg>) => void) {
    if (this.underlyingWinProxy != null) {
      this.underlyingWinProxy.addEventListener("message", f);
    } else if (this.underlyingMsgPort != null) {
      this.underlyingMsgPort.addEventListener("message", f);
    } else if (this.underlyingSocket != null) {
      this.underlyingSocket.addEventListener("message", f);
    }
  }

  public detachRecvListener(f: (e: MessageEvent<Msg>) => void) {
    if (this.underlyingWinProxy != null) {
      this.underlyingWinProxy.removeEventListener("message", f);
    } else if (this.underlyingMsgPort != null) {
      this.underlyingMsgPort.removeEventListener("message", f);
    } else if (this.underlyingSocket != null) {
      this.underlyingSocket.removeEventListener("message", f);
    }
  }
}