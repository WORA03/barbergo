/* eslint-disable @typescript-eslint/no-unused-vars */
type RouteContext<_Route extends string = string> = {
  params: Promise<Record<string, string>>;
};
