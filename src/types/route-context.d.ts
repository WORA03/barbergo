type RouteContext<_Route extends string = string> = {
  params: Promise<Record<string, string>>;
};
