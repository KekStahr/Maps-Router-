/** Fehler vom Gateway. `message` ist eine deutsche Meldung und darf direkt angezeigt werden. */
export class GatewayError extends Error {
  /** HTTP-Status, `0` = Gateway nicht erreichbar. */
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GatewayError";
    this.status = status;
  }
}
