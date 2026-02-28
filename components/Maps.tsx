import { useDriverStore, useLocationStore } from '@/store';
import { View, StyleSheet, ActivityIndicator ,Text} from 'react-native';
import MapView, {Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { calculateDriverTimes, calculateRegion, generateMarkersFromData } from '@/lib/map';
import { useEffect,useState } from 'react';
import { Driver, MarkerData } from '@/types/type';
import { icons } from '@/constants';
import { useFetch } from '@/lib/fetch';

const Maps = () => {
  const {data:drivers,loading,error}=useFetch<Driver[]>("/(api)/driver")
  const {
    userLongitude,
    userLatitude,
    destinationLatitude,
    destinationLongitude
  }=useLocationStore()
  const [marker,setMarker]=useState<MarkerData[]>([])
  useEffect(()=>{
    
    if(Array.isArray(drivers)){
      if(!userLatitude || !userLongitude){
        return
      }
      const nmarker=generateMarkersFromData({
        data:drivers,
        userLatitude,
        userLongitude
      })
      setMarker(nmarker)
    }
  },[drivers])
  useEffect(()=>{
    if(marker.length>0 && destinationLatitude!==undefined && destinationLongitude!==undefined){
      calculateDriverTimes({
        markers:marker,
        userLatitude,
        userLongitude,
        destinationLatitude,
        destinationLongitude
      }).then((drivers)=>{
        setDrivers(drivers as MarkerData[])
      })
    }
  },[marker,destinationLatitude,destinationLongitude])
  const {selectedDriver,setDrivers}=useDriverStore()
  const region = calculateRegion({
    userLongitude,
    userLatitude,
    destinationLatitude,
    destinationLongitude
  })
  if(loading || !userLongitude || !userLatitude || !destinationLongitude || !destinationLatitude){
   return(
    <View style={{display:"flex",justifyContent:"center",alignItems:"center",width:"100%"}}>
      <ActivityIndicator size="small" color="#000"/>
    </View>
   )
  }
  if(error){
    return(
    <View style={{display:"flex",justifyContent:"center",alignItems:"center",width:"100%"}}>
      <Text>error:{error}</Text>
    </View>
   )
  }
  return (
    <View style={{ flex: 1 }}>
      <MapView
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFillObject}
        initialRegion={region}
        mapType="standard"
        showsUserLocation={true} 
      >
        {marker.map((mark)=>(
          <Marker
          key={mark.id}
          coordinate={{
            latitude:mark.latitude,
            longitude:mark.longitude
          }}
          title={mark.title}
          image={
            selectedDriver===mark.id ?  icons.selectedMarker : icons.marker
          }
          />
        ))}
      </MapView>
    </View>
  );
};

export default Maps;