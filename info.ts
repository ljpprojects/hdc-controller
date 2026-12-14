// If a rule is marked EXTERNAL then the controller fully manages it outside of
// the game's runtime (like HDC2 and an instance'snpassive income)
//
// An INTERNAL rule means the controller fully manages it inside the game's
// runtime (and a request to the controller should always be made)
//
// An OVERRIDE rule means the instance should respond to messages looking to
// retrieve or override the value/behaviour, but otherwise manage it itself
//
// An UNMANAGED rule means the instance should fully manage the value/behaviour.
export type ControllerRule = {
  management: "EXTERNAL" | "INTERNAL" | "OVERRIDE" | "UNMANAGED",
  freezeOnReq?: boolean
};

// Helper class to aid in the creation of ControllerRules
export class ControllerRules {
  protected _rule: ControllerRule;

  constructor(r: ControllerRule) {
    this._rule = r;
  }

  get rule(): ControllerRule {
    return this._rule;
  }

  public freezeOnReq(v: boolean = true): ControllerRules {
    this._rule.freezeOnReq = v;
    return this;
  }

  public static readonly External = new ControllerRules({
    management: "EXTERNAL",
    freezeOnReq: false,
  });

  public static readonly Internal = new ControllerRules({
    management: "INTERNAL",
    freezeOnReq: false,
  });

  public static readonly Override = new ControllerRules({
    management: "OVERRIDE",
    freezeOnReq: false,
  });

  public static readonly Unmanaged = new ControllerRules({
    management: "UNMANAGED",
    freezeOnReq: false,
  });
};

// Controllers should have a decent amount of control over the game, basically
// they allow for a cursed form of modding
export type ControllerInfo = {
  /**
   * URL of the controller.
   */
  url: string,

  /**
   * Display name of the controller.
   */
  name: string,

  /**
   * The state of the controller as of sending the response/request.
   *
   * LIVE: The instance is actively being controlled and is in (or should think
   *       it's in) a visible state.
   *
   * DOWN: The instance is being controlled but is not in (or shouldn't think
   *       it is in) a visible state.
   *
   * CONNECT: The instance is only just now being controlled
   *
   * DISCONNECT: The instance is about to become uncontrolled
   */
  state: "LIVE" | "DOWN" | "DISCONNECT" | "CONNECT",

  /**
   * Rules specifying how the controller manages aspects of the game.
   */
  rules: {
    autoSaveEnabled: boolean,

    income: {
      /**
       * EXTERNAL: No passive income is generated and it is assumed the
       *           controller manages it between saves.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Passive income is generated, but the rate can be overriden
       *           and read by the controller via messages.
       */
      passive: ControllerRule,

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Active income is generated, but the amount can be overriden
       *           and read by the controller via messages.
       */
      active: ControllerRule,
    },

    dmms: {
      interest: {
        /**
         * EXTERNAL: Interest rate adjustments are not made and are assumed to be
         *           managed by the controller.
         *
         * INTERNAL: On an interest rate adjustments, a request is sent to the
         *           controller with relevant statistics and the received rate
         *           is applied.
         *
         * OVERRIDE: Interest rate adjustments are normal, but the rate can be
         *           overriden and read by the controller via messages.
         */
        rateAdjustments: ControllerRule,

        /**
         * EXTERNAL: Interest on debits are not applied and are assumed to be
         *           managed by the controller.
         *
         * INTERNAL: Not supported.
         *
         * OVERRIDE: Not supported.
         */
        debits: ControllerRule,
      },

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: When a repayment is made via the DMS menu, a request is sent
       *           to the controller with the current hddbts, repayment
       *           percentage, and hds, and the receieved hddbts and hds are
       *           applied.
       *
       * OVERRIDE: Repayments can be made via the DMS menu, but the hddbts can
       *           be read by the controller, and the controller can make a
       *           repayment.
       */
      repayments: ControllerRule,

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Debits are managed and issued by the game, and the
       *           controller can request a debit be made at any time.
       */
      debit: ControllerRule,
    },

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: All requests to the backend are sent to the controller.
     *
     * OVERRIDE: Not supported.
     */
    backend: ControllerRule,

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: When the playtime clock is read, a request to the controller
     *           is sent, and the received value is used (it should be in ms).
     *
     * OVERRIDE: Not supported.
     */
    playtime: ControllerRule,

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: Random numbers are obtained via a request to the controller.
     *
     * OVERRIDE: Not supported.
     */
    rng: ControllerRule,

    generators: {
      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: After buying a new generator, a request is sent to the
       *           controller with the old price, new count, and generator
       *           name, and the response is used as the new price.
       *
       * OVERRIDE: Normal rules apply for generator rule increases, but the
       *           increase rate can be read and modified by the controller, as
       *           can the prices of each generator.
       */
      increase: ControllerRule,

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: A request is sent to the generator whenever a generator is
       *           checked for buyability, with the current hds, generator
       *           name, generator count, and generator price.
       *
       * OVERRIDE: Normal buyability rules apply, but the controller can force
       *           a generator to become buyable/unbuyable for a definite or
       *           indefinite period, or reset to the normal buyability rules.
       */
      buyable: ControllerRule,
    },

    notifications: {
      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Only notifications from the controller are displayed.
       *
       * OVERRIDE: Normal notifications are made, and the controller can create
       *           a notification.
       */
      send: ControllerRule,

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Notifications are not displayed in the instance, and are
       *           instead routed to the controller.
       *
       * OVERRIDE: Not supported.
       */
      route: ControllerRule,
    },

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: When changing settings, the old settings are sent to the
     *           controller and the received settings from the controller are
     *           applied.
     *
     * OVERRIDE: The controller can send a message to change or get settings.
     */
    settings: ControllerRule,

    mode: {
      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: The controller can send a request to the instance to change
       *           the game mode it is currently in, or to get the game mode it
       *           is currently in.
       */
      enter: ControllerRule,
    },
  },
};
