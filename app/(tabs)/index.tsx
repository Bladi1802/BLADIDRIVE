import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const N8N_WEBHOOK_URL = 'http://0.0.0.0:5678/webhook/taxi-ai';

type TaxiDispatchResponse = {
  driver?: {
    name?: string;
    car?: string;
    plate?: string;
  };
  assignedDriver?: {
    name?: string;
    car?: string;
    plate?: string;
  };
  distanceKm?: number;
  distance?: number;
  etaMinutes?: number;
  eta?: number;
  origin?: string;
  destination?: string;
};

type TripConfirmation = {
  driverName: string;
  car: string;
  plate: string;
  distanceKm: number;
  etaMinutes: number;
  origin: string;
  destination: string;
};

const samplePrompt = 'Necesito un taxi de Plaza Rio a UABC Otay.';

function normalizeDispatchResponse(data: TaxiDispatchResponse): TripConfirmation {
  const driver = data.driver ?? data.assignedDriver ?? {};

  return {
    driverName: driver.name ?? 'Conductor asignado',
    car: driver.car ?? 'Auto por confirmar',
    plate: driver.plate ?? 'Sin placas',
    distanceKm: Number(data.distanceKm ?? data.distance ?? 0),
    etaMinutes: Number(data.etaMinutes ?? data.eta ?? 0),
    origin: data.origin ?? 'Origen detectado por IA',
    destination: data.destination ?? 'Destino detectado por IA',
  };
}

export default function HomeScreen() {
  const [prompt, setPrompt] = useState(samplePrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [trip, setTrip] = useState<TripConfirmation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => prompt.trim().length > 8 && !isLoading, [isLoading, prompt]);

  async function requestTaxi() {
    if (!canSubmit) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setTrip(null);

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          requestedAt: new Date().toISOString(),
          source: 'BLADDRIVE Expo',
        }),
      });

      if (!response.ok) {
        throw new Error(`n8n respondio con estado ${response.status}`);
      }

      const data = (await response.json()) as TaxiDispatchResponse;
      setTrip(normalizeDispatchResponse(data));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo conectar con el webhook de n8n.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.kicker}>Taxi AI</Text>
            <Text style={styles.title}>BLADDRIVE</Text>
            <Text style={styles.subtitle}>
              Solicita un viaje en lenguaje natural y recibe el conductor mas cercano desde n8n.
            </Text>
          </View>

          <View style={styles.requestPanel}>
            <Text style={styles.label}>Solicitud de viaje</Text>
            <TextInput
              editable={!isLoading}
              multiline
              onChangeText={setPrompt}
              placeholder="Ej. Necesito ir de Plaza Rio a UABC Otay"
              placeholderTextColor="#7f8a99"
              style={styles.input}
              textAlignVertical="top"
              value={prompt}
            />

            <Pressable
              accessibilityRole="button"
              disabled={!canSubmit}
              onPress={requestTaxi}
              style={({ pressed }) => [
                styles.button,
                !canSubmit && styles.buttonDisabled,
                pressed && canSubmit && styles.buttonPressed,
              ]}>
              {isLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>Solicitar taxi</Text>
              )}
            </Pressable>
          </View>

          {isLoading && (
            <View style={styles.statusPanel}>
              <ActivityIndicator color="#0f766e" size="large" />
              <Text style={styles.statusTitle}>Procesando solicitud</Text>
              <Text style={styles.statusText}>
                n8n esta interpretando origen, destino y disponibilidad de conductores.
              </Text>
            </View>
          )}

          {error && (
            <View style={styles.errorPanel}>
              <Text style={styles.errorTitle}>No se pudo despachar el viaje</Text>
              <Text style={styles.errorText}>{error}</Text>
              <Text style={styles.helperText}>
                Verifica que n8n este activo y que esta URL use la IP local correcta:
                {'\n'}
                {N8N_WEBHOOK_URL}
              </Text>
            </View>
          )}

          {trip && (
            <View style={styles.confirmationPanel}>
              <Text style={styles.confirmationKicker}>Viaje despachado</Text>
              <Text style={styles.driverName}>{trip.driverName}</Text>

              <View style={styles.routeBox}>
                <View style={styles.routePoint}>
                  <View style={styles.originDot} />
                  <View style={styles.routeTextGroup}>
                    <Text style={styles.routeLabel}>Origen</Text>
                    <Text style={styles.routeText}>{trip.origin}</Text>
                  </View>
                </View>
                <View style={styles.routeLine} />
                <View style={styles.routePoint}>
                  <View style={styles.destinationDot} />
                  <View style={styles.routeTextGroup}>
                    <Text style={styles.routeLabel}>Destino</Text>
                    <Text style={styles.routeText}>{trip.destination}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.metricGrid}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Auto</Text>
                  <Text style={styles.metricValue}>{trip.car}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Placas</Text>
                  <Text style={styles.metricValue}>{trip.plate}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Distancia</Text>
                  <Text style={styles.metricValue}>{trip.distanceKm.toFixed(1)} km</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Llegada</Text>
                  <Text style={styles.metricValue}>{Math.round(trip.etaMinutes)} min</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7f8',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    gap: 18,
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    gap: 8,
    paddingTop: 12,
  },
  kicker: {
    color: '#0f766e',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: '#111827',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 0,
  },
  subtitle: {
    color: '#4b5563',
    fontSize: 16,
    lineHeight: 23,
  },
  requestPanel: {
    backgroundColor: '#ffffff',
    borderColor: '#dde5e8',
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  label: {
    color: '#1f2937',
    fontSize: 15,
    fontWeight: '800',
  },
  input: {
    backgroundColor: '#f8fafb',
    borderColor: '#cfd8dd',
    borderRadius: 8,
    borderWidth: 1,
    color: '#111827',
    fontSize: 16,
    lineHeight: 22,
    minHeight: 118,
    padding: 14,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 8,
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
  },
  buttonPressed: {
    opacity: 0.86,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  statusPanel: {
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 18,
  },
  statusTitle: {
    color: '#064e3b',
    fontSize: 17,
    fontWeight: '900',
  },
  statusText: {
    color: '#047857',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  errorPanel: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
  errorTitle: {
    color: '#9f1239',
    fontSize: 16,
    fontWeight: '900',
  },
  errorText: {
    color: '#be123c',
    fontSize: 14,
    lineHeight: 20,
  },
  helperText: {
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 19,
  },
  confirmationPanel: {
    backgroundColor: '#ffffff',
    borderColor: '#d7dee2',
    borderRadius: 8,
    borderWidth: 1,
    gap: 16,
    padding: 16,
  },
  confirmationKicker: {
    color: '#0f766e',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  driverName: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  routeBox: {
    backgroundColor: '#f8fafb',
    borderRadius: 8,
    gap: 8,
    padding: 14,
  },
  routePoint: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
  },
  routeLine: {
    backgroundColor: '#cbd5e1',
    height: 18,
    marginLeft: 6,
    width: 2,
  },
  originDot: {
    backgroundColor: '#0f766e',
    borderRadius: 6,
    height: 12,
    marginTop: 4,
    width: 12,
  },
  destinationDot: {
    backgroundColor: '#dc2626',
    borderRadius: 6,
    height: 12,
    marginTop: 4,
    width: 12,
  },
  routeTextGroup: {
    flex: 1,
    gap: 2,
  },
  routeLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  routeText: {
    color: '#111827',
    fontSize: 15,
    lineHeight: 21,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metric: {
    backgroundColor: '#f3f6f7',
    borderRadius: 8,
    flexBasis: '47%',
    flexGrow: 1,
    gap: 4,
    minHeight: 78,
    padding: 12,
  },
  metricLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  metricValue: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '900',
  },
});
