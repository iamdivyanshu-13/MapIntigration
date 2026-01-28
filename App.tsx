import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  NativeModules,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { LocationModule } = NativeModules;

interface Location {
  latitude: number;
  longitude: number;
}

interface Place {
  name: string;
  latitude: number;
  longitude: number;
  distance: number;
}

const App = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ];

      const granted = await PermissionsAndroid.requestMultiple(permissions);

      console.log('Permission results:', granted); 

      const fineStatus = granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
      const coarseStatus = granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION];

      if (
        fineStatus === PermissionsAndroid.RESULTS.GRANTED ||
        coarseStatus === PermissionsAndroid.RESULTS.GRANTED
      ) {
        console.log('Location permission granted → fetching places');
        const data = await LocationModule.getNearbyPlaces();
        setLocation(data.location);
        setPlaces(data.places);
      } else {
        let errorMsg = 'Location permissions denied';

        if (
          fineStatus === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ||
          coarseStatus === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          errorMsg =
            'Location permission permanently denied. Please enable it in Settings > Apps > Your App > Permissions > Location.';
          Alert.alert('Permission Blocked', errorMsg, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        } else {
          Alert.alert(
            'Permission Required',
            'This app needs location access to show nearby places on the map.',
            [{ text: 'OK' }]
          );
        }

        setError(errorMsg);
      }
    } catch (err) {
      console.error('Permission request error:', err);
      setError('Failed to request location permissions');
    }
  };

  const handleMarkerPress = (place: Place) => {
    setSelectedPlace(place);
    // Alert.alert(place.name, `Distance: ${place.distance.toFixed(2)} km`);
  };

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        <Marker
          coordinate={{ latitude: location.latitude, longitude: location.longitude }}
          title="Your Location"
          pinColor="blue"
        />
        {places.map((place, index) => (
          <Marker
            key={index}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            title={place.name}
            onPress={() => handleMarkerPress(place)}
          />
        ))}
      </MapView>

     {selectedPlace && (
  <View style={styles.placeCard}>
    <Text style={styles.placeName}>{selectedPlace.name}</Text>

    <View style={styles.row}>
      <Text style={styles.label}>Distance</Text>
      <Text style={styles.value}>
        {selectedPlace.distance.toFixed(2)} km
      </Text>
    </View>

    <Text
      style={styles.close}
      onPress={() => setSelectedPlace(null)}
    >
      CLOSE
    </Text>
  </View>
)}

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  error: { color: 'red', textAlign: 'center', fontSize: 16, padding: 20 },
  info: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  placeCard: {
  position: 'absolute',
  bottom: 16,
  left: 16,
  right: 16,
  backgroundColor: '#ffffff',
  borderRadius: 12,
  padding: 16,
  elevation: 6,
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 8,
},

placeName: {
  fontSize: 18,
  fontWeight: '600',
  marginBottom: 8,
  color: '#333',
},

row: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginTop: 4,
},

label: {
  color: '#666',
  fontSize: 14,
},

value: {
  color: '#000',
  fontSize: 14,
  fontWeight: '500',
},

close: {
  marginTop: 12,
  textAlign: 'center',
  color: '#1976D2',
  fontWeight: '600',
},
  
});

export default App;