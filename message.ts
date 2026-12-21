/***** Instance messages (for INTERNAL rules) *****/

import { ControllerInfo } from "./info";

export type InstanceDMSRateAdjMsg = {
  kind: "dmsrateadj",
  id: number,

  /**
   * How much of the debt was paid off in the period, relatively
   */
  paymentsRel: number,
  lastDebiting: number,
  currentRate: number,

  /**
   * How much playtime has passed until the adjustment was needed, or null if getting playtime is not unmanaged
   */
  playtime: number | null,
};

export type InstanceDMSRepaymentMsg = {
  kind: "dmsrepayment",
  id: number,
  hddbts: number,
  repaymentPcnt: number,
  hds: number,
};

export type InstanceBackendReqMsg<B> = {
  kind: "backendreq",
  id: number,
  req: B,
};

export type InstanceMessageResMsg<M, ReqKind> = {
  kind: "messageres",
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: M,
};

export type InstancePlaytimeMsg = {
  kind: "playtime",
  id: number,
};

export type InstanceRngMsg = {
  kind: "rng",
  id: number,
  bytes: number,
};

export type InstanceGenIncreaseMsg<G> = {
  kind: "genincrease",
  id: number,
  generator: G,
  oldPrice: number,
  newCount: number
};

export type InstanceGenBuyabilityMsg<G> = {
  kind: "genbuyability",
  id: number,
  generator: G,
  hds: number,
  price: number,
  count: number,
};

export type InstanceNotifRouteMsg = {
  kind: "notifroute",
  id: number,
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
};

export type InstanceSettingsMsg<S> = {
  kind: "settings",
  id: number,
  oldSettings: S,
};

export type InstancePingMsg = {
  kind: "ping",
  id: number,
};

export type InstanceMsgIgnored<Reason, ReqKind> = {
  kind: "msgignored",
  id: number,
  ignored: {
    kind: ReqKind,
    id: number,
  },
  reason: Reason,
};

export type InstanceMsgAck<ReqKind> = {
  kind: "ack",
  id: number,
  acknowledged: {
    kind: ReqKind,
    id: number
  },
};

/**
 * @typeParam Gen - The generator type (must extend a string or a number)
 * @typeParam Settings  The settings type (must extend a string, number, or an object)
 * @typeParam BackendReq - The backend request type (must extend an object)
 * @typeParam MessageRes - The message response type (must extend an object)
 * @typeParam ReqKind - The message request kind (must extend a string or a number)
 * @typeparam IgnoredReason - Reasons a message may be ignored (must extend a string or a number)
 */
export type InstanceMessage<
  Gen extends string | number,
  Settings extends string | number | object,
  BackendReq extends object,
  MessageRes extends object,
  ReqKind extends string | number,
  IgnoredReason extends string | number,
> =
  | InstanceDMSRateAdjMsg
  | InstanceBackendReqMsg<BackendReq>
  | InstanceMessageResMsg<MessageRes, ReqKind>
  | InstancePlaytimeMsg
  | InstanceRngMsg
  | InstanceGenIncreaseMsg<Gen>
  | InstanceGenBuyabilityMsg<Gen>
  | InstanceNotifRouteMsg
  | InstanceSettingsMsg<Settings>
  | InstancePingMsg
  | InstanceMsgAck<ReqKind>
  | InstanceMsgIgnored<IgnoredReason, ReqKind>;

/***** Controller messages (for OVERRIDE rules or responses to INTERNAL rules) *****/

export type ControllerPassiveIncMsg = {
  kind: "passiveinc",
  id: number,
  newRate: number | null, // null to read value
};

export type ControllerActiveIncMsg = {
  kind: "activeinc",
  id: number,
  newHds: number | null,
};

export type ControllerDMSRateAdjMsg = {
  kind: "dmsrateadj",
  id: number,
  newRate: number | null,
};

export type ControllerDMSRepayMsg = {
  kind: "dmsrepay",
  id: number,
  amount: number | null,
};

export type ControllerDMSDebitMsg = {
  kind: "dmsdebit",
  id: number,
  amount: number | null,
};

export type ControllerPriceIncMsg = {
  kind: "priceinc",
  id: number,
  newRate: number | null,
};

export type ControllerGenPriceMsg<G> = {
  kind: "genprice",
  id: number,
  generator: G,
  newPrice: number | null,
};

export type ControllerGenBuyabilityMsg<G> = {
  kind: "genbuyabilitymod",
  id: number,
  generator: G,
  buyability: boolean,
  period: number | null, // null for indefinite
};

export type ControllerGenBuyabilityRstMsg<G> = {
  kind: "genbuyabilityreset",
  id: number,
  generator: G,
};

export type ControllerNotifSendMsg = {
  kind: "notifsend",
  id: number,
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
};

export type ControllerSettingsMsg<S> = {
  kind: "settings",
  id: number,
  newSettings: S | null,
};

export type ControllerEnterModeMsg<M> = {
  kind: "entermode",
  id: number,
  mode: M | null,
};

export type ControllerMessageResMsg<M, ReqKind> = {
  kind: "messageres",
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: M,
  info: ControllerInfo,
};

export type ControllerBackendResMsg<B, ReqKind> = {
  kind: "backendres",
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: B,
  info: ControllerInfo,
};

export type ControllerMsgIgnored<Reason, ReqKind> = {
  kind: "msgignored",
  id: number,
  ignored: {
    kind: ReqKind,
    id: number,
  },
  reason: Reason,
};

export type ControllerMsgAck<ReqKind> = {
  kind: "ack",
  id: number,
  acknowledged: {
    kind: ReqKind,
    id: number
  },
};

/**
 * @typeParam Gen - The generator type (must extend a string or a number)
 * @typeParam Settings - The settings type (must extend a string, number, or an object)
 * @typeParam Mode - The mode type (must extend a string or number)
 * @typeParam BackendRes - The backend response type (must extend an object)
 * @typeParam MessageRes - The controller message response type (must extend an object)
 * @typeParam MsgReqKind - The message request kind (must extend a string or number)
 * @typeParam BackendReqKind - The backend request kind (must extend a string or number)
 * @typeparam IgnoredReason - Reasons a message may be ignored (must extend a string or a number)
 */
export type ControllerMessage<
  Gen extends string | number,
  Settings extends string | number | object,
  Mode extends string | number,
  BackendRes extends object,
  MessageRes extends object,
  MsgReqKind extends string | number,
  BackendReqKind extends string | number,
  IgnoredReason extends string | number,
> =
  | ControllerPassiveIncMsg
  | ControllerActiveIncMsg
  | ControllerDMSRateAdjMsg
  | ControllerDMSRepayMsg
  | ControllerDMSDebitMsg
  | ControllerPriceIncMsg
  | ControllerGenPriceMsg<Gen>
  | ControllerGenBuyabilityMsg<Gen>
  | ControllerGenBuyabilityRstMsg<Gen>
  | ControllerNotifSendMsg
  | ControllerSettingsMsg<Settings>
  | ControllerEnterModeMsg<Mode>
  | ControllerMessageResMsg<MessageRes, MsgReqKind>
  | ControllerBackendResMsg<BackendRes, BackendReqKind>
  | ControllerMsgAck<MsgReqKind>
  | ControllerMsgIgnored<IgnoredReason, MsgReqKind>;
