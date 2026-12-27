import { useQuery } from "@tanstack/react-query";
import { getStationPhotos, stationPhotoBlobUrl, type StationPhoto } from "../api/stationPhotos";

/** Clave de React Query de la galería de una estación (ver StationPhotos.tsx). Aparte para que StationReviews la invalide sin importar el componente. */
export function stationPhotosQueryKey(nodeId: string) {
  return ["stationPhotos", nodeId] as const;
}

/** Primero las que subió la gente, que muestran el cargador; la vista de la calle, al final. */
const ORDEN: Record<StationPhoto["tipo"], number> = { usuario: 0, resena: 1, mapillary: 2 };

/** La galería de una estación, compartida entre la ficha y el cartel del mapa. */
export function useStationPhotos(nodeId: string) {
  return useQuery({
    queryKey: stationPhotosQueryKey(nodeId),
    queryFn: ({ signal }) => getStationPhotos(nodeId, signal),
    select: (g) => ({ ...g, fotos: [...g.fotos].sort((a, b) => ORDEN[a.tipo] - ORDEN[b.tipo]) }),
  });
}

/**
 * La imagen de una foto como blob URL (se sirve con login). Cacheada por
 * ruta: una foto nunca cambia de contenido (si se borra, la próxima tiene
 * otra ruta), así que no se vuelve a bajar al entrar y salir de la ficha.
 */
export function usePhotoUrl(path: string) {
  const { data } = useQuery({
    queryKey: ["stationPhotoFile", path],
    queryFn: () => stationPhotoBlobUrl(path),
    staleTime: Infinity,
  });
  return data ?? null;
}
