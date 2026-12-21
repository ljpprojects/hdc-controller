import {ControllerMessage, InstanceMessage} from "../message";

/**
 * A filter for messages. Kind should be your ControllerMessage<...>["kind"]
 */
export type MessageFilter<Kind> = {
  kind?: Kind,
  id?: number,
  respondingTo?: {
    id: number,
  },
  acknowledging?: {
    id: number,
  },
  ignoring?: {
    id: number,
  }
};

let lastMsgId = 0;

/**
 * Get the next message ID. All message IDs have to be created through this
 * function, or it may be possible for two messages to share an ID.
 */
export const nextMsgId = () => lastMsgId++;

export type MessageListenerFn<Msg> = (m: Msg) => void;
export type MessageListener<Kind, Msg> = {
  filter: MessageFilter<Kind>,
  fn: MessageListenerFn<Msg>,
  id: number,
};
