import {ControllerMessage, InstanceMessage} from "../message";
import {MessageFilter, MessageListener, MessageListenerFn} from "./index";
import {MessagingProxy} from "./proxy";

/**
 * Messenger class for receiving messages from an instance. Does not send
 * responses, add that functionality to your listeners.
 */
export class InstRxMessenger<
  InstMsg extends InstanceMessage<
    string | number, // Generator enum
    string | number | object, // Settings type
    object, // Backend request type
    object, // Message response type
    string | number // IgnoredReason
  >,
> {
  protected listeners
    = new Map<InstMsg["kind"] | null, MessageListener<InstMsg["kind"], InstMsg>[]>();

  protected lastListenerId: number = 0;

  protected readonly proxy: MessagingProxy<InstMsg>;

  public instOrigin: string;

  constructor(instOrigin: string, proxy: MessagingProxy<InstMsg>) {
    this.proxy = proxy;
    this.instOrigin = instOrigin;
    this.proxy.attachRecvListener((e) => {
      if (this.instOrigin !== "*" && e.origin !== this.instOrigin) return;
      this.processMessage(e.data);
    });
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

  public processMessage(m: InstMsg) {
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
  public waitForMessage<SubMsg extends InstMsg>(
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
  async* consumeMessages<SubMsg extends InstMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
  ): AsyncGenerator<SubMsg, void, boolean | undefined> {
    while (true) {
      const shouldExit = (yield await this.waitForMessage(filter)) ?? false;
      if (shouldExit) break;
    }

    return;
  }

  public attachMsgListener<SubMsg extends InstMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    const ls = this.listeners.get(filter.kind ?? null);
    const l = {
      filter,
      fn,
      id: this.lastListenerId++,
    } as MessageListener<SubMsg["kind"], InstMsg>;

    if (ls == null) {
      this.listeners.set(filter.kind ?? null, [l]);
    } else {
      ls.push(l);
    }

    return l.id;
  }

  public detachMsgListener(
    kind: InstMsg["kind"] | null,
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
 * Messenger class for sending messages to an instance.
 */
export class InstTxMessenger<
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
  public instOrigin: string;
  protected readonly proxy: MessagingProxy<CtlMsg>;

  protected afterListeners = new Map<CtlMsg["kind"] | null, MessageListener<CtlMsg["kind"], CtlMsg>[]>();
  protected lastAfterId = 0;

  constructor(instOrigin: string, proxy: MessagingProxy<CtlMsg>) {
    this.instOrigin = instOrigin;
    this.proxy = proxy;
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

  public sendToInstance(m: CtlMsg): CtlMsg {
    this.proxy.sendMsg(m, this.instOrigin);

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

  public attachMsgListener<SubMsg extends CtlMsg>(
    _event: "AFTER",
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    const ls = this.afterListeners.get(filter.kind ?? null);
    const l = {
      filter,
      fn,
      id: this.lastAfterId++,
    } as MessageListener<SubMsg["kind"], CtlMsg>;

    if (ls == null) {
      this.afterListeners.set(filter.kind ?? null, [l]);
    } else {
      ls.push(l);
    }

    return l.id;
  }

  public detachMsgListener(
    kind: CtlMsg["kind"] | null,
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
 * Messenger class that can send and receive messages from an instance.
 */
export class InstDuplexMessenger<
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
  protected readonly rx: InstRxMessenger<InstMsg>;
  protected readonly tx: InstTxMessenger<CtlMsg>;

  constructor(instOrigin: string, rx: MessagingProxy<InstMsg>, tx: MessagingProxy<CtlMsg>) {
    this.rx = new InstRxMessenger<InstMsg>(instOrigin, rx);
    this.tx = new InstTxMessenger<CtlMsg>(instOrigin, tx);
  }

  get instOrigin() {
    return this.rx.instOrigin;
  }

  set instOrigin(o: string) {
    this.rx.instOrigin = o;
    this.tx.instOrigin = o;
  }

  public sendToInstance(msg: CtlMsg) {
    return this.tx.sendToInstance(msg);
  }

  /**
   * Waits for a message matching the given filter for up to timeoutMs
   * milliseconds. Does not add an indefinite listener.
   *
   * @param filter    A filter specifying which message should be captured
   * @param timeoutMs The timeout in milliseconds, or null for no timeout
   */
  public waitForMessage<SubMsg extends InstMsg>(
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
  async* consumeMessages<SubMsg extends InstMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
  ): AsyncGenerator<SubMsg, void, boolean | undefined> {
    yield* this.rx.consumeMessages(filter);
  }

  public attachRxListener<SubMsg extends InstMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    return this.rx.attachMsgListener(filter, fn);
  }

  public detachRxListener(
    kind: InstMsg["kind"] | null,
    id: number
  ): boolean {
    return this.rx.detachMsgListener(kind, id);
  }

  public attachTxListener<SubMsg extends CtlMsg>(
    filter: MessageFilter<SubMsg["kind"]>,
    fn: MessageListenerFn<SubMsg>,
  ): number {
    return this.tx.attachMsgListener("AFTER", filter, fn);
  }

  public detachTxListener(
    kind: CtlMsg["kind"] | null,
    id: number
  ): boolean {
    return this.tx.detachMsgListener(kind, id);
  }
}