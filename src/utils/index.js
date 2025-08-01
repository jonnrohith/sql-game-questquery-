export const createPageUrl = (pageName) => {
  const pageMap = {
    Dashboard: "/",
    QueryBuilder: "/query-builder",
    Detective: "/detective",
    SpeedChallenge: "/speed-challenge",
    Playground: "/playground"
  };
  
  return pageMap[pageName] || "/";
}; 