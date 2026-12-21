/** Fehler, wenn ein Routing-Server nicht mit 2xx antwortet. */
export class RoutingHttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
    readonly body: string,
  ) {
    super(`Routing-Server antwortet mit ${status} auf ${url}`);
    this.name = "RoutingHttpError";
  }
}
