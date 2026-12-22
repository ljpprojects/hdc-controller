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
  public freezeOnReq: boolean;
  public management: ControllerRule["management"];

  constructor(r: ControllerRule) {
    this.freezeOnReq = r.freezeOnReq ?? true;
    this.management = r.management;
  }

  public freezeOnRequest(v: boolean = true): ControllerRules {
    this.freezeOnReq = true;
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
}

export type ControllerRulesObj<T extends ControllerRule | boolean> = {
  autoSaveEnabled: boolean,

  /**
   * EXTERNAL: Not supported.
   *
   * INTERNAL: Not supported.
   *
   * OVERRIDE: Both the controller and user can submit a .wasm bundle which
   *           can be used for modding the game.
   */
  modding: T,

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
    passive: T,

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: Not supported.
     *
     * OVERRIDE: Active income is generated, but the amount can be overriden
     *           and read by the controller via messages.
     */
    active: T,
  },

  dmms: {
    interest: {
      /**
       * EXTERNAL: Interest rate adjustments are not made and are assumed to
       *           be managed by the controller while the instance is not
       *           running.
       *
       * INTERNAL: On an interest rate adjustments, a request is sent to the
       *           controller with relevant statistics and the received rate
       *           is applied.
       *
       * OVERRIDE: Interest rate adjustments are made as normal, but the rate
       *           can be overridden and read by the controller via messages.
       */
      rateAdjustments: T,
    },

    loans: {
      /**
       * EXTERNAL: Loans cannot be created in the D&MMS menu, and it is
       *           assumed that if a loan is created it will happen while the
       *           instance is not running.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Loans can be created by both the user and controller.
       */
      create: T,

      /**
       * EXTERNAL: Loans cannot be repaid in the D&MMS menu, and it is
       *           assumed that loan repayments are made while the instance
       *           is not running (the controller should probably also manage
       *           interest rates)
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Repayments can be made by the user via the D&MMS menu or
       *           by the controller.
       */
      repayments: T,
    },

    overdrafts: {
      /**
       * EXTERNAL: Overdrafts cannot be repaid in the D&MMS menu, and it is
       *           assumed that repayments are made while the instance is not
       *           running (the interest rate should probably be managed by
       *           the controller too)
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Repayments can be made by the user via the D&MMS menu or
       *           by the controller.
       */
      repayments: T,

      /**
       * EXTERNAL: The payment period of an overdraft cannot be modified in
       *           the D&MMS menu, and it is assumed adjustments happen while
       *           the instance is not running.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: The user and controller can both change the payment period
       *           of an overdraft.
       */
      periodChanges: T,
    },

    savings: {
      /**
       * EXTERNAL: Savings accounts cannot be created in the D&MMS menu, and
       *           it is assumed that if a loan is created it will happen
       *           while the instance is not running.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Savings accounts can be created by both the user and
       *           controller.
       */
      create: T,

      /**
       * EXTERNAL: Deposits cannot be made, and it is assumed deposits will
       *           occur while the instance is not running.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Deposits can be made by the user and controller.
       */
      deposit: T,

      /**
       * EXTERNAL: Not supported.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Withdrawals can be made by the user and controller.
       */
      withdraw: T,
    },

    autopayments: {
      /**
       * EXTERNAL: Autopayment shares cannot be configured by the user, and
       *           it is assumed that the controller modifies them while the
       *           instance is not running.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Both the controller and user can modify the shares of
       *           income that go toward repaying debts.
       */
      configureShare: T,

      /**
       * EXTERNAL: Only supported if configureShare is set to EXTERNAL. If it
       *           is, then this disables toggling the state of autopayments
       *           in the D&MMS menu.
       *
       * INTERNAL: Not supported.
       *
       * OVERRIDE: Both the user and controller can toggle autopayment state.
       */
      toggle: T,
    },
  },

  /**
   * EXTERNAL: Not supported.
   *
   * INTERNAL: All requests to the backend are sent to the controller.
   *
   * OVERRIDE: Not supported.
   */
  backend: T,

  /**
   * EXTERNAL: Not supported.
   *
   * INTERNAL: When the playtime clock is read, a request to the controller
   *           is sent, and the received value is used (it should be in ms).
   *
   * OVERRIDE: Not supported.
   */
  playtime: T,

  /**
   * EXTERNAL: Not supported.
   *
   * INTERNAL: Random numbers are obtained via a request to the controller.
   *
   * OVERRIDE: Not supported.
   */
  rng: T,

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
    increase: T,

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
    buyable: T,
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
    send: T,

    /**
     * EXTERNAL: Not supported.
     *
     * INTERNAL: Notifications are not displayed in the instance, and are
     *           instead routed to the controller.
     *
     * OVERRIDE: Not supported.
     */
    route: T,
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
  settings: T,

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
    enter: T,
  },
};

// Controllers should have a decent amount of control over the game, basically
// they allow for a cursed form of modding
export type ControllerInfo = {
  /**
   * Origin of the controller.
   */
  origin: string,

  /**
   * Display name of the controller.
   */
  name: string,

  /**
   * Preferred communication method of the controller.
   *
   * MESSAGING will use the messaging API and requires the controller to have
   * the instance as an iframe.
   */
  prefComm: "MESSAGING";

  /**
   * The id of the controller. There is no central list of IDs, so depending on
   * how the controller uses it, it may or may not need to be unique against
   * other controller IDs.
   *
   * An ID should be an 8-character alphanumeric string.
   *
   * HDC2 uses the ID "hdc2-ctl".
   */
  id: string,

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
   * Rules specifying how the controller manages aspects of the game. If these
   * are not sent, then the last given rules are used, or the message ignored
   * if no rules have yet been sent.
   */
  rules: ControllerRulesObj<ControllerRule>
};

/**
 * Instance information.
 */
export type InstanceInfo = {
  /**
   * Origin of the instance, like https://dev.hdc.ljpprojects.org for HDC1 v3.
   */
  origin: string,

  /**
   * Display name of the instance.
   */
  name: string,

  /**
   * The ID assigned to this instance, or null if the controller did not assign
   * one.
   */
  id: string | null,

  /**
   * Rules that are supported by the instance.
   */
  supportedRules: ControllerRulesObj<boolean>,
};
