/***** Instance messages (for INTERNAL rules) *****/

import { ControllerInfo } from "./info";

export type InstanceDMSRateAdjMsg = {
  kind: "dmsrateadj",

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

  hddbts: number,
  repaymentPcnt: number,
  hds: number,
};

export type InstanceBackendReqMsg<B> = {
  kind: "backendreq",
  req: B,
};

export type InstanceMessageResMsg<M, ReqKind> = {
  kind: "messageres",
  to: ReqKind,
  res: M,
};

export type InstancePlaytimeMsg = {
  kind: "playtime",
};

export type InstanceRngMsg = {
  kind: "rng",
  bytes: number,
};

export type InstanceGenIncreaseMsg<G> = {
  kind: "genincrease",
  generator: G,
  oldPrice: number,
  newCount: number
};

export type InstanceGenBuyabilityMsg<G> = {
  kind: "genbuyability",
  generator: G,
  hds: number,
  price: number,
  count: number,
};

export type InstanceNotifRouteMsg = {
  kind: "notifroute",
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
};

export type InstanceSettingsMsg<S> = {
  kind: "settings",
  oldSettings: S,
};

export type InstanceMessage<Gen, Settings, BackendReq, MessageRes, ReqKind>
  = InstanceDMSRateAdjMsg
  | InstanceBackendReqMsg<BackendReq>
  | InstanceMessageResMsg<MessageRes, ReqKind>
  | InstancePlaytimeMsg
  | InstanceRngMsg
  | InstanceGenIncreaseMsg<Gen>
  | InstanceGenBuyabilityMsg<Gen>
  | InstanceNotifRouteMsg
  | InstanceSettingsMsg<Settings>
  ;

/***** Controller messages (for OVERRIDE rules or responses to INTERNAL rules) *****/

export type ControllerPassiveIncMsg = {
  kind: "passiveinc",
  newRate: number | null, // null to read value
};

export type ControllerActiveIncMsg = {
  kind: "activeinc",
  newHds: number | null,
};

export type ControllerDMSRateAdjMsg = {
  kind: "dmsrateadj",
  newRate: number | null,
};

export type ControllerDMSRepayMsg = {
  kind: "dmsrepay",
  amount: number | null,
};

export type ControllerDMSDebitMsg = {
  kind: "dmsdebit",
  amount: number | null,
};

export type ControllerPriceIncMsg = {
  kind: "priceinc",
  newRate: number | null,
};

export type ControllerGenPriceMsg<G> = {
  kind: "genprice",
  generator: G,
  newPrice: number | null,
};

export type ControllerGenBuyabilityMsg<G> = {
  kind: "genbuyabilitymod",
  generator: G,
  buyability: boolean,
  period: number | null, // null for indefinite
};

export type ControllerGenBuyabilityRstMsg<G> = {
  kind: "genbuyabilityreset",
  generator: G,
};

export type ControllerNotifSendMsg = {
  kind: "notifsend",
  title?: string,
  body: string,
  proiminence: "PROMINENT" | "POPUP" | "BANNER";
  dismissalMode: "AUTO" | "MANUAL";
  dismissalTimeMs?: number,
  pauseGame?: boolean,
};

export type ControllerSettingsMsg<S> = {
  kind: "settings",
  newSettings: S | null,
};

export type ControllerEnterModeMsg<M> = {
  kind: "entermode",
  mode: M | null,
};

export type ControllerMessageResMsg<M, ReqKind> = {
  kind: "messageres",
  to: ReqKind,
  res: M,
  info: ControllerInfo,
};

export type ControllerBackendResMsg<B, ReqKind> = {
  kind: "backendres",
  to: ReqKind,
  res: B,
  info: ControllerInfo,
};

export type ControllerMessage<Gen, Settings, Mode, BackendRes, MessageRes, MsgReqKind, BackendReqKind>
  = ControllerPassiveIncMsg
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
  ;
