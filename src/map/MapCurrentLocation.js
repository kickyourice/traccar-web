import * as maplibregl from 'maplibre-gl';
import { useEffect } from 'react';
import { map } from './core/MapView';
import { toMapCoordinates } from './core/mapUtil';
import { useTheme } from '@mui/material';

// 浏览器 Geolocation API 返回的是 WGS-84 坐标，而部分地图样式（如高德、腾讯）
// 基于 GCJ-02 坐标系，因此定位结果需要像设备位置一样先转换坐标再放到地图上。
const convertPosition = (position) => {
  if (!position || !map.coordinateSystem) {
    return position;
  }
  const { coords } = position;
  const [longitude, latitude] = toMapCoordinates(coords.longitude, coords.latitude);
  return {
    coords: {
      latitude,
      longitude,
      accuracy: coords.accuracy,
      altitude: coords.altitude,
      altitudeAccuracy: coords.altitudeAccuracy,
      heading: coords.heading,
      speed: coords.speed,
    },
    timestamp: position.timestamp,
  };
};

const MapCurrentLocation = () => {
  const theme = useTheme();

  useEffect(() => {
    const control = new maplibregl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      },
      // 持续监听定位，蓝点才能随着移动实时刷新
      trackUserLocation: true,
    });

    // maplibre 控件会直接用原始坐标绘制蓝点并移动镜头，
    // 因此在控件处理定位结果之前先完成坐标转换。
    if (control._onSuccess) {
      const onSuccess = control._onSuccess;
      control._onSuccess = (position) => onSuccess.call(control, convertPosition(position));
    }

    map.addControl(control, theme.direction === 'rtl' ? 'top-left' : 'top-right');
    return () => map.removeControl(control);
  }, [theme.direction]);

  return null;
};

export default MapCurrentLocation;
