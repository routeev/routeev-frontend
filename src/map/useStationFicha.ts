import { useQuery } from "@tanstack/react-query";
import { getStationFicha, type FichaEstacion } from "../api/graph";

/**
 * Precio y comercios de una estación. Si no llegan (sin conexión, o una API
 * anterior que no los manda) no se dibuja nada: el resto de la ficha alcanza.
 */
export function useStationFicha(nodeId: string | null): FichaEstacion | null {
  const query = useQuery({
    queryKey: ["stationFicha", nodeId],
    queryFn: () => getStationFicha(nodeId!),
    enabled: nodeId != null,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
  return query.data ?? null;
}
