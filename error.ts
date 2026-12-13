export type ControllerErrorAbbrev
  = "ECMPL" // Not implemented
  | "ECINV" // Invalid controller state
  | "ECRUL" // Rule violation
  | "ECTIM" // Controller timeout
  | "ECMSG" // Invalid message

export type InstanceErrorAbbrev
  = "EIMPL" // Not implemented
  | "EIINV" // Invalid instance state
  | "EIRUL" // Rule violation
  | "EITIM" // Instance timeout
  | "EIMSG" // Invalid message
