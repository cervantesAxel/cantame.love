import { useMutation } from "@tanstack/react-query";
import createDedication from "@/fetchers/dedication/create-dedication";

// Nothing to invalidate: the list of dedications stays sealed until the serenade opens
function useCreateDedication() {
  return useMutation({ mutationFn: createDedication });
}

export default useCreateDedication;
