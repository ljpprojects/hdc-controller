// Module for interfacing with the controller from an instance context

import {ControllerMessage, ControllerMsgAck, InstanceMessage, InstancePingMsg} from "../message";
import {MessageFilter, MessageListener, MessageListenerFn, nextMsgId} from "./index";
import {MessagingProxy} from "./proxy";

/**
 * Messenger class for receiving messages from a controller. Does not send
 * responses, add that functionality to your listeners.
 *
 * For example:
 *
 * ```typescript
 * // Create a receiving messenger using the default message type,
 * // ControllerMessage<any, any, any, any, any, any, any>, which only listens
 * // for messages where the source origin is http://localhost:8788
 * const ctlProxy = MessageProxy.overWindowProxy(window.parent);
 * const ctlRx = new CtlRxMessenger("http://localhost:8788", ctlProxy);
 * ctlRx.attachMsgListener({}, (m) => {
 *   console.log("Received message from http://localhost:8788", m);
 * });
 *
 * // Wait for any message from the controller, with a timeout of 1s
 * const msg = await ctlRx.waitForMessage({}, 1000);
 * ```
 */
export class CtlRxMessenger<
  CtlMsg extends ControllerMessage<
    string | number, // Gen
    string | number | object, // Settings
    string | number, // Mode
    object, // BackendRes
    object, // MessageRes
    string | number, // BackendReqKind
    string | number // IgnoredReason
  >,
> {
  protected listeners
    = new Map<CtlMsg["kind"] | null, MessageListener<CtlMsg["kind"], CtlMsg>[]>();

  protected lastListenerId: number = 0;

  protected readonly proxy: MessagingProxy<CtlMsg>;

  public ctlOrigin: string;

  constructor(ctlOrigin: string, proxy: MessagingProxy<CtlMsg>) {
    this.proxy = proxy;
    this.ctlOrigin = ctlOrigin;
    this.proxy.attachRecvListener((e) => {
      if (this.ctlOrigin !== "*" && e.origin !== this.ctlOrigin) return;
      this.processMessage(e.data);
    });
  }

  protected runFilter(m: CtlMsg, f: MessageFilter<CtlMsg["kind"]>) {
    if (f.kind != null && m.kind !== f.kind) return false;
    if (f.id != null && m.id !== f.id) return false;
    if (
      (m.kind === "messageres" || m.kind === "backendres")
      && f.respondingTo != null
    ) {
      return m.to.id === f.respondingTo.id;
    }

    if (
      (m.kind === "ack")
      && f.acknowledging != null
    ) {
      return m.acknowledged.id === f.acknowledging.id;
    }

    if (
      (m.kind === "msgignored")
      && f.ignoring != null
    ) {
      return m.ignored.id === f.ignoring.id;
    }

    return true;
  }

  public processMessage(m: CtlMsg) {
    const candidates = [];
    const ls1 = this.listeners.get(m.kind);
    const ls2 = this.listeners.get(null); // Listeners for all msg kinds
    if (ls1 != null) candidates.push(...ls1);
    if (ls2 != null) candidates.push(...ls2);

    let listenerDidRun = false;
    for (const l of candidates) {
      if (!this.runFilter(m, l.filter)) continue;

      l.fn(m);
      listenerDidRun = true;
    }

    return listenerDidRun;
  }

  /**
   * Waits for a message matching the given filter for up to timeoutMs
   * milliseconds. Does not add an indefinite listener.
   *
   * @param filter    A filter specifying which message should be captured
   * @param timeoutMs The timeout in milliseconds, or null for no timeout
   */
  public waitForMessage<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    timeoutMs?: number,
  ): Promise<SubMsg> {
    return new Promise((res, rej) => {
      let id: number;
      id = this.attachMsgListener(filter, (m) => {
        res(m);
        this.detachMsgListener(filter.kind ?? null, id);
      })

      if (timeoutMs != null) setTimeout(
        () => {
          rej("Timed out");
          this.detachMsgListener(filter.kind ?? null, id);
        },
        timeoutMs
      );
    });
  }

  /**
   * An indefinite async generator which, on .next(), will wait for a message
   * and then yield it. I call it indefinite because it will only end if you
   * call .next(true)
   *
   * @param filter The filter specifying the messages to consume
   */
  async* consumeMessages<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
  ): AsyncGenerator<SubMsg, void, boolean | undefined> {
    while (true) {
      const shouldExit = (yield await this.waitForMessage(filter)) ?? false;
      if (shouldExit) break;
    }

    return;
  }

  public attachMsgListener<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    const ls = this.listeners.get(filter.kind ?? null);
    const l = {
      filter,
      fn,
      id: this.lastListenerId++,
    } as MessageListener<SubMsg["kind"], CtlMsg>;

    if (ls == null) {
      this.listeners.set(filter.kind ?? null, [l]);
    } else {
      ls.push(l);
    }

    return l.id;
  }

  public detachMsgListener(
    kind: CtlMsg["kind"] | null,
    id: number
  ): boolean {
    const ls = this.listeners.get(kind);
    if (ls == null) return false;

    const plen = ls.length;
    this.listeners.set(kind, ls.filter(l => l.id !== id));

    return this.listeners.get(kind)!.length !== plen;
  }
}

/**
 * Messenger class for sending messages to a controller.
 */
export class CtlTxMessenger<
  InstMsg extends InstanceMessage<
    string | number, // Generator enum
    string | number | object, // Settings type
    object, // Backend request type
    object, // Message response type
    string | number // IgnoredReason
  >,
> {
  public ctlOrigin: string;
  protected readonly proxy: MessagingProxy<InstMsg>;

  protected afterListeners = new Map<InstMsg["kind"] | null, MessageListener<InstMsg["kind"], InstMsg>[]>();
  protected lastAfterId = 0;

  constructor(ctlOrigin: string, proxy: MessagingProxy<InstMsg>) {
    this.ctlOrigin = ctlOrigin;
    this.proxy = proxy;
  }

  protected runFilter(m: InstMsg, f: MessageFilter<InstMsg["kind"]>) {
    if (f.kind != null && m.kind !== f.kind) return false;
    if (f.id != null && m.id !== f.id) return false;
    if (
      (m.kind === "messageres")
      && f.respondingTo != null
    ) {
      return m.to.id === f.respondingTo.id;
    }

    if (
      (m.kind === "ack")
      && f.acknowledging != null
    ) {
      return m.acknowledged.id === f.acknowledging.id;
    }

    if (
      (m.kind === "msgignored")
      && f.ignoring != null
    ) {
      return m.ignored.id === f.ignoring.id;
    }

    return true;
  }

  public sendToController(m: InstMsg): InstMsg {
    this.proxy.sendMsg(m, this.ctlOrigin);

    const candidates = [];
    const ls1 = this.afterListeners.get(m.kind);
    const ls2 = this.afterListeners.get(null); // Listeners for all msg kinds
    if (ls1 != null) candidates.push(...ls1);
    if (ls2 != null) candidates.push(...ls2);

    for (const l of candidates) {
      if (!this.runFilter(m, l.filter)) continue;

      l.fn(m);
    }

    return m;
  }

  public attachMsgListener<SubMsg extends InstMsg>(
    _event: "AFTER",
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    const ls = this.afterListeners.get(filter.kind ?? null);
    const l = {
      filter,
      fn,
      id: this.lastAfterId++,
    } as MessageListener<SubMsg["kind"], InstMsg>;

    if (ls == null) {
      this.afterListeners.set(filter.kind ?? null, [l]);
    } else {
      ls.push(l);
    }

    return l.id;
  }

  public detachMsgListener(
    kind: InstMsg["kind"] | null,
    id: number
  ): boolean {
    const ls = this.afterListeners.get(kind);
    if (ls == null) return false;

    const plen = ls.length;
    this.afterListeners.set(kind, ls.filter(l => l.id !== id));

    return this.afterListeners.get(kind)!.length !== plen;
  }
}

/**
 * Messenger class that can send and receive messages from a controller. Still
 * does not send responses, add that functionality to your listeners.
 *
 * ```typescript
 * const rxProxy = MessagingProxy.overWindowProxy<...>(window.parent);
 *
 * const txProxy = MessagingProxy.overWindowProxy<...>(window.parent);
 *
 * const duplex = new CtlDuplexMessenger("http://localhost:8787", rxProxy, txProxy);
 *
 * duplex.sendToInstance({
 *   kind: "ping",
 *   id: 0,
 * } satisfies InstancePingMsg);
 *
 * // Wait for ack
 * try {
 *   await duplex.waitForMessage<ControllerMsgAck<...>>({
 *     kind: "ack",
 *     acknowledging: {
 *       id: 0,
 *     }
 *   }, 1000);
 * } catch (e) {
 *   console.error("Timed out!");
 * }
 * ```
 */
export class CtlDuplexMessenger<
  CtlMsg extends ControllerMessage<
    string | number, // Gen
    string | number | object, // Settings
    string | number, // Mode
    object, // BackendRes
    object, // MessageRes
    string | number, // BackendReqKind
    string | number // IgnoredReason
  >,
  InstMsg extends InstanceMessage<
    string | number, // Generator enum
    string | number | object, // Settings type
    object, // Backend request type
    object, // Message response type
    string | number // IgnoredReason
  >
> {
  protected readonly rx: CtlRxMessenger<CtlMsg>;
  protected readonly tx: CtlTxMessenger<InstMsg>;

  constructor(ctlOrigin: string, rx: MessagingProxy<CtlMsg>, tx: MessagingProxy<InstMsg>) {
    this.rx = new CtlRxMessenger<CtlMsg>(ctlOrigin, rx);
    this.tx = new CtlTxMessenger<InstMsg>(ctlOrigin, tx);
  }

  public sendToController(msg: InstMsg): InstMsg {
    return this.tx.sendToController(msg);
  }

  /**
   * Waits for a message matching the given filter for up to timeoutMs
   * milliseconds. Does not add an indefinite listener.
   *
   * @param filter    A filter specifying which message should be captured
   * @param timeoutMs The timeout in milliseconds, or null for no timeout
   */
  public waitForMessage<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    timeoutMs?: number,
  ): Promise<SubMsg> {
    return this.rx.waitForMessage(filter, timeoutMs);
  }

  /**
   * An indefinite async generator which, on .next(), will wait for a message
   * and then yield it. I call it indefinite because it will only end if you
   * call .next(true)
   *
   * @param filter The filter specifying the messages to consume
   */
  async* consumeMessages<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
  ): AsyncGenerator<SubMsg, void, boolean | undefined> {
    yield* this.rx.consumeMessages(filter);
  }

  public attachRxListener<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    return this.rx.attachMsgListener(filter, fn);
  }

  public detachRxListener(
    kind: CtlMsg["kind"] | null,
    id: number
  ): boolean {
    return this.rx.detachMsgListener(kind, id);
  }

  public attachTxListener<SubMsg extends InstMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    return this.tx.attachMsgListener("AFTER", filter, fn);
  }

  public detachTxListener(
    kind: InstMsg["kind"] | null,
    id: number
  ): boolean {
    return this.tx.detachMsgListener(kind, id);
  }

  get ctlOrigin() {
    return this.rx.ctlOrigin;
  }

  set ctlOrigin(o: string) {
    this.rx.ctlOrigin = o;
    this.tx.ctlOrigin = o;
  }
}