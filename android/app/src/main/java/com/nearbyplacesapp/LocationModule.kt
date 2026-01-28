package com.nearbyplacesapp

import android.Manifest
import android.content.pm.PackageManager
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import com.nearbyplacesapp.repository.LocationRepository
import com.nearbyplacesapp.viewmodel.LocationViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class LocationModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private val viewModel: LocationViewModel = LocationViewModel(LocationRepository(reactContext))

    override fun getName(): String = "LocationModule"

    @ReactMethod
    fun getNearbyPlaces(promise: Promise) {
        CoroutineScope(Dispatchers.Main).launch {
            try {
                // Check permissions
                if (!hasLocationPermissions()) {
                    promise.reject("PERMISSION_DENIED", "Location permissions not granted")
                    return@launch
                }

                val location = withContext(Dispatchers.IO) { viewModel.getCurrentLocation() }
                if (location == null) {
                    promise.reject("LOCATION_ERROR", "Failed to get location or location is off")
                    return@launch
                }

                val places = withContext(Dispatchers.IO) { viewModel.getNearbyPlaces(location.latitude, location.longitude) }

                val result = WritableNativeMap().apply {
                    putMap("location", Arguments.createMap().apply {
                        putDouble("latitude", location.latitude)
                        putDouble("longitude", location.longitude)
                    })
                    putArray("places", Arguments.createArray().apply {
                        places.forEach { place ->
                            pushMap(Arguments.createMap().apply {
                                putString("name", place.name)
                                putDouble("latitude", place.latitude)
                                putDouble("longitude", place.longitude)
                                putDouble("distance", place.distance)
                            })
                        }
                    })
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("ERROR", e.message)
            }
        }
    }

    private fun hasLocationPermissions(): Boolean {
        return ContextCompat.checkSelfPermission(reactApplicationContext, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED &&
               ContextCompat.checkSelfPermission(reactApplicationContext, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
    }
}