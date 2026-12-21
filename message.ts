/***** Instance messages (for INTERNAL rules) *****/

import { ControllerInfo } from "./info";
import { InstanceInfo } from "./info";

export enum InstanceMessageKind {
  BackendReq = "backendreq",
  MessageRes = "messageres",
  Playtime = "playtime",
  Rng = "rng",
  GenIncrease = "genincrease",
  GenBuyability = "genbuyability",
  NotifRoute = "notifroute",
  Settings = "settings",
  Ping = "ping",
  MsgIgnored = "msgignored",
  Ack = "ack",
}

export enum ControllerMessageKind {
  PassiveInc = "passiveinc",
  ActiveInc = "activeinc",
  PriceInc = "priceinc",
  GenPrice = "genprice",
  GenBuyabilityMod = "genbuyabilitymod",
  GenBuyabilityRst = "genbuyabilityreset",
  NotifSend = "notifsend",
  Settings = "settings",
  EnterMode = "entermode",
  MessageRes = "messageres",
  BackendRes = "backendres",
  Ack = "ack",
  MsgIgnored = "msgignored",
}

export type InstanceBackendReqMsg<B> = {
  kind: InstanceMessageKind.BackendReq,
  id: number,
  req: B,
  info?: InstanceInfo,
};

export type InstanceMessageResMsg<M, ReqKind> = {
  kind: InstanceMessageKind.MessageRes,
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: M,
  info?: InstanceInfo,

};

export type InstancePlaytimeMsg = {
  kind: InstanceMessageKind.Playtime,
  id: number,
  info?: InstanceInfo,
};

export type InstanceRngMsg = {
  kind: InstanceMessageKind.Rng,
  id: number,
  bytes: number,
  info?: InstanceInfo,
};

export type InstanceGenIncreaseMsg<G> = {
  kind: InstanceMessageKind.GenIncrease,
  id: number,
  generator: G,
  oldPrice: number,
  newCount: number,
  info?: InstanceInfo,
};

export type InstanceGenBuyabilityMsg<G> = {
  kind: InstanceMessageKind.GenBuyability,
  id: number,
  generator: G,
  hds: number,
  price: number,
  count: number,
  info?: InstanceInfo,
};

export type InstanceNotifRouteMsg = {
  kind: InstanceMessageKind.NotifRoute,
  id: number,
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
  info?: InstanceInfo,
};

export type InstanceSettingsMsg<S> = {
  kind: InstanceMessageKind.Settings,
  id: number,
  oldSettings: S,
  info?: InstanceInfo,
};

export type InstancePingMsg = {
  kind: InstanceMessageKind.Ping,
  id: number,
  lastCtlInfo: ControllerInfo | null, // You can use pings to update controller info
  info?: InstanceInfo,
};

export type InstanceMsgIgnored<Reason, ReqKind> = {
  kind: InstanceMessageKind.MsgIgnored,
  id: number,
  ignored: {
    kind: ReqKind,
    id: number,
  },
  reason: Reason,
  info?: InstanceInfo,
};

export type InstanceMsgAck<ReqKind> = {
  kind: InstanceMessageKind.Ack,
  id: number,
  acknowledged: {
    kind: ReqKind,
    id: number
  },
  info?: InstanceInfo,
};

/**
 * @typeParam Gen - The generator type (must extend a string or a number)
 * @typeParam Settings  The settings type (must extend a string, number, or an object)
 * @typeParam BackendReq - The backend request type (must extend an object)
 * @typeParam MessageRes - The message response type (must extend an object)
 * @typeparam IgnoredReason - Reasons a message may be ignored (must extend a string or a number)
 */
export type InstanceMessage<
  Gen extends string | number,
  Settings extends string | number | object,
  BackendReq extends object,
  MessageRes extends object,
  IgnoredReason extends string | number,
> =
  | InstanceBackendReqMsg<BackendReq>
  | InstanceMessageResMsg<MessageRes, ControllerMessageKind>
  | InstancePlaytimeMsg
  | InstanceRngMsg
  | InstanceGenIncreaseMsg<Gen>
  | InstanceGenBuyabilityMsg<Gen>
  | InstanceNotifRouteMsg
  | InstanceSettingsMsg<Settings>
  | InstancePingMsg
  | InstanceMsgAck<ControllerMessageKind>
  | InstanceMsgIgnored<IgnoredReason, ControllerMessageKind>;

/***** Controller messages (for OVERRIDE rules or responses to INTERNAL rules) *****/

export type ControllerPassiveIncMsg = {
  kind: ControllerMessageKind.PassiveInc,
  id: number,
  newRate: number | null, // null to read value
  info?: ControllerInfo,
};

export type ControllerActiveIncMsg = {
  kind: ControllerMessageKind.ActiveInc,
  id: number,
  newHds: number | null,
  info?: ControllerInfo,
};

export type ControllerPriceIncMsg = {
  kind: ControllerMessageKind.PriceInc,
  id: number,
  newRate: number | null,
  info?: ControllerInfo,
};

export type ControllerGenPriceMsg<G> = {
  kind: ControllerMessageKind.GenPrice,
  id: number,
  generator: G,
  newPrice: number | null,
  info?: ControllerInfo,
};

export type ControllerGenBuyabilityMsg<G> = {
  kind: ControllerMessageKind.GenBuyabilityMod,
  id: number,
  generator: G,
  buyability: boolean,
  period: number | null, // null for indefinite
  info?: ControllerInfo,
};

export type ControllerGenBuyabilityRstMsg<G> = {
  kind: ControllerMessageKind.GenBuyabilityRst,
  id: number,
  generator: G,
  info?: ControllerInfo,
};

export type ControllerNotifSendMsg = {
  kind: ControllerMessageKind.NotifSend,
  id: number,
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
  info?: ControllerInfo,
};

export type ControllerSettingsMsg<S> = {
  kind: ControllerMessageKind.Settings,
  id: number,
  newSettings: S | null,
  info?: ControllerInfo,
};

export type ControllerEnterModeMsg<M> = {
  kind: ControllerMessageKind.EnterMode,
  id: number,
  mode: M | null,
  info?: ControllerInfo,
};

export type ControllerMessageResMsg<M, ReqKind> = {
  kind: ControllerMessageKind.MessageRes,
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: M,
  info?: ControllerInfo,
};

export type ControllerBackendResMsg<B, ReqKind> = {
  kind: ControllerMessageKind.BackendRes,
  id: number,
  to: {
    kind: ReqKind,
    id: number,
  },
  res: B,
  info: ControllerInfo,
};

export type ControllerMsgIgnored<Reason, ReqKind> = {
  kind: ControllerMessageKind.MsgIgnored,
  id: number,
  ignored: {
    kind: ReqKind,
    id: number,
  },
  reason: Reason,
  info?: ControllerInfo,
};

export type ControllerMsgAck<ReqKind> = {
  kind: ControllerMessageKind.Ack,
  id: number,
  acknowledged: {
    kind: ReqKind,
    id: number
  },
  info?: ControllerInfo,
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
  BackendReqKind extends string | number,
  IgnoredReason extends string | number,
> =
  | ControllerPassiveIncMsg
  | ControllerActiveIncMsg
  | ControllerPriceIncMsg
  | ControllerGenPriceMsg<Gen>
  | ControllerGenBuyabilityMsg<Gen>
  | ControllerGenBuyabilityRstMsg<Gen>
  | ControllerNotifSendMsg
  | ControllerSettingsMsg<Settings>
  | ControllerEnterModeMsg<Mode>
  | ControllerMessageResMsg<MessageRes, InstanceMessageKind>
  | ControllerBackendResMsg<BackendRes, BackendReqKind>
  | ControllerMsgAck<InstanceMessageKind>
  | ControllerMsgIgnored<IgnoredReason, InstanceMessageKind>;
