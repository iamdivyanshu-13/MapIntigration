# Nearby Places Map App

A simple map-based mobile application that displays the user's current location and nearby places on a map.

- **React Native** handles the UI (map display, markers, interaction)
- **Android Native (Kotlin)** handles location services, permissions, and data fetching using **MVVM** architecture
- Data is exposed to React Native via a **Native Module**

Built as part of an Android + React Native interview assignment.

## Features

- Shows user's current location on the map (blue marker)
- Displays mock nearby places as markers
- On marker tap: shows place name and distance (in km) via Alert + bottom overlay
- Proper permission handling (location access)
- Error states: permission denied, location services off, fetch failures
- Fully asynchronous operations (Coroutines + Promises)
- Clear MVVM separation on Android side

## Architecture
