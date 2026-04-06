import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';

/**
 * Requests all BLE-related permissions for the current platform.
 * Android 12+ needs BLUETOOTH_SCAN + BLUETOOTH_CONNECT.
 * Android 6-11 needs ACCESS_FINE_LOCATION.
 * iOS relies on Info.plist NSBluetoothAlwaysUsageDescription.
 * @returns true if all required permissions were granted.
 */
export async function requestBLEPermissions(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    // iOS handles permissions via Info.plist — no runtime request needed
    return true;
  }

  if (Platform.OS === 'android') {
    const androidVersion = parseInt(String(Platform.Version), 10);

    if (androidVersion >= 31) {
      // Android 12+ (API 31+)
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);

      const allGranted =
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED;

      if (!allGranted) {
        showPermissionDeniedAlert();
      }
      return allGranted;
    } else {
      // Android 6-11
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission Required',
          message:
            'SentinelCare needs Location permission to scan for Bluetooth devices.\n\n' +
            'Android requires this permission for Bluetooth Low Energy scanning — ' +
            'we do NOT track your physical location.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        }
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        showPermissionDeniedAlert();
        return false;
      }
      return true;
    }
  }

  return false;
}

function showPermissionDeniedAlert() {
  Alert.alert(
    'Bluetooth Permission Required',
    'SentinelCare needs Bluetooth access to connect to your smartwatch.\n\nPlease grant Bluetooth permissions in your device settings.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]
  );
}

export function showBluetoothOffModal(onOpenSettings: () => void) {
  Alert.alert(
    'Bluetooth is Off',
    'Please enable Bluetooth to sync with your smartwatch.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Enable Bluetooth', onPress: onOpenSettings },
    ]
  );
}
