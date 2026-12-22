import { Marker, Popup } from "react-leaflet";
import { useTranslation } from "../../i18n/LanguageProvider";
import { destinationIcon, originIcon, stopIcon } from "../markerIcons";
import { useMapStore } from "../mapStore";
import { Cartel, CARTEL } from "./Cartel";

export function OriginDestinationMarkers() {
  const { t } = useTranslation();
  const om = t.map.layers.originDestinationMarkers;
  const originNode = useMapStore((s) => s.originNode);
  const destinationNode = useMapStore((s) => s.destinationNode);
  const paradas = useMapStore((s) => s.paradas);

  return (
    <>
      {originNode && (
        <Marker position={[originNode.lat, originNode.lon]} icon={originIcon()} zIndexOffset={500}>
          <Popup {...CARTEL}>
            <Cartel titulo={originNode.name}>
              <p>{om.origin}</p>
            </Cartel>
          </Popup>
        </Marker>
      )}
      {paradas.map((p, i) =>
        p.point ? (
          <Marker
            key={p.key}
            position={[p.point.lat, p.point.lon]}
            icon={stopIcon(i + 1)}
            zIndexOffset={400}
          >
            <Popup {...CARTEL}>
              <Cartel titulo={p.point.name}>
                <p>{om.stop(i + 1)}</p>
              </Cartel>
            </Popup>
          </Marker>
        ) : null
      )}
      {destinationNode && (
        <Marker
          position={[destinationNode.lat, destinationNode.lon]}
          icon={destinationIcon()}
          zIndexOffset={500}
        >
          <Popup {...CARTEL}>
            <Cartel titulo={destinationNode.name}>
              <p>{om.destination}</p>
            </Cartel>
          </Popup>
        </Marker>
      )}
    </>
  );
}
