/**
 * Edición de los textos de la portada y de «Quiénes somos». Vaciar un campo
 * devuelve el texto original del sitio.
 */
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getBaseTexts,
  getEditedTexts,
  saveTexts,
  SITE_TEXT_SECTIONS,
  type SiteTexts,
} from '@/api/site-texts';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export default function TextosScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [base, setBase] = useState<SiteTexts>({});
  const [values, setValues] = useState<SiteTexts>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [b, edited] = await Promise.all([getBaseTexts(), getEditedTexts()]);
        setBase(b);
        // Cada campo arranca con el texto vigente (editado u original).
        const all: SiteTexts = {};
        for (const s of SITE_TEXT_SECTIONS) {
          for (const f of s.fields) all[f.key] = edited[f.key] ?? b[f.key] ?? '';
        }
        setValues(all);
      } catch (e) {
        Alert.alert('Error', e instanceof Error ? e.message : 'No se cargaron los textos.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSave() {
    setSaving(true);
    try {
      // Lo que quedó igual al original no se guarda como cambio.
      const payload: SiteTexts = {};
      for (const [k, v] of Object.entries(values)) {
        payload[k] = v.trim() === (base[k] ?? '').trim() ? '' : v;
      }
      await saveTexts(payload);
      Alert.alert('Guardado', 'Los textos se verán en el sitio en un minuto.');
    } catch (e) {
      Alert.alert('No se pudo guardar', e instanceof Error ? e.message : 'Error desconocido.');
    } finally {
      setSaving(false);
    }
  }

  function onReset(key: string) {
    setValues((v) => ({ ...v, [key]: base[key] ?? '' }));
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ title: 'Textos del sitio' }} />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.accent} />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: 48 + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
        >
          {SITE_TEXT_SECTIONS.map((section) => (
            <View key={section.title} style={styles.section}>
              <ThemedText type="subtitle">{section.title}</ThemedText>
              {section.fields.map((f) => (
                <View key={f.key} style={styles.field}>
                  <View style={styles.labelRow}>
                    <ThemedText type="smallBold">{f.label}</ThemedText>
                    {base[f.key] !== undefined && values[f.key] !== base[f.key] && (
                      <Pressable onPress={() => onReset(f.key)} hitSlop={8}>
                        <ThemedText type="linkPrimary">Restaurar original</ThemedText>
                      </Pressable>
                    )}
                  </View>
                  <TextInput
                    style={[
                      styles.input,
                      f.multiline && styles.multiline,
                      { backgroundColor: theme.backgroundElement, color: theme.text },
                    ]}
                    value={values[f.key] ?? ''}
                    onChangeText={(t) => setValues((v) => ({ ...v, [f.key]: t }))}
                    multiline={f.multiline}
                    placeholderTextColor={theme.textSecondary}
                  />
                  {f.hint && (
                    <ThemedText type="small" themeColor="textSecondary">
                      {f.hint}
                    </ThemedText>
                  )}
                </View>
              ))}
            </View>
          ))}

          <Pressable
            style={[styles.submit, { backgroundColor: theme.accent, opacity: saving ? 0.6 : 1 }]}
            onPress={onSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={theme.onAccent} />
            ) : (
              <ThemedText type="smallBold" style={{ color: theme.onAccent }}>
                Guardar textos
              </ThemedText>
            )}
          </Pressable>
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  section: { gap: 14 },
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  multiline: { minHeight: 140, textAlignVertical: 'top' },
  submit: { paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
});
