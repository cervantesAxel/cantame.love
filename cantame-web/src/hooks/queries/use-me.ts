import { useQuery } from "@tanstack/react-query";
import { meQueryOptions } from "./me-query";

function useMe() {
  return useQuery(meQueryOptions());
}

export default useMe;
