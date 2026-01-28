package com.nearbyplacesapp.repository

import android.content.Context
import android.location.Location
import com.google.android.gms.location.LocationServices
import com.google.android.gms.tasks.Tasks
import com.nearbyplacesapp.model.Place
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

class LocationRepository(private val context: Context) {

    private val fusedLocationClient = LocationServices.getFusedLocationProviderClient(context)

    suspend fun getCurrentLocation(): Location? {
        return try {
            Tasks.await(fusedLocationClient.lastLocation)
        } catch (e: Exception) {
            null
        }
    }

    suspend fun getNearbyPlaces(lat: Double, lon: Double): List<Place> {
        // Mock data: Places within ~5km
        val mockPlaces = listOf(
            Place("Coffee Shop", lat + 0.01, lon + 0.01, 0.0),
            Place("Park", lat + 0.02, lon - 0.01, 0.0),
            Place("Library", lat - 0.015, lon + 0.02, 0.0)
        )
        return mockPlaces.map { it.copy(distance = calculateDistance(lat, lon, it.latitude, it.longitude)) }
    }

    private fun calculateDistance(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val r = 6371.0 // Earth radius in km
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2) * sin(dLat / 2) + cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2) * sin(dLon / 2)
        val c = 2 * atan2(sqrt(a), sqrt(1 - a))
        return r * c
    }
}