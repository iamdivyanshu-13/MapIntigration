package com.nearbyplacesapp.viewmodel

import android.location.Location
import androidx.lifecycle.ViewModel
import com.nearbyplacesapp.model.Place
import com.nearbyplacesapp.repository.LocationRepository

class LocationViewModel(private val repository: LocationRepository) : ViewModel() {

    suspend fun getCurrentLocation(): Location? {
        return repository.getCurrentLocation()
    }

    suspend fun getNearbyPlaces(lat: Double, lon: Double): List<Place> {
        return repository.getNearbyPlaces(lat, lon)
    }
}