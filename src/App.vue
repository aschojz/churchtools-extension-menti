<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { connect, access, setup } from './utils/kv-store'
import { message, action, working } from './state'
const route = useRoute()
const ready = ref(false),
  role = ref(''),
  failed = ref(false)
async function init() {
  ready.value = false
  failed.value = false
  message.value = ''
  try {
    await connect()
    role.value = route.name === 'join' ? 'participant' : await access()
    ready.value = true
  } catch {
    failed.value = true
  }
}
watch(() => route.name === 'join', init, { immediate: true })
</script>
<template>
  <div
    v-if="
      failed ||
      !ready ||
      role === 'setup' ||
      role === 'guest' ||
      (role === 'screen' && route.name !== 'screen')
    "
    class="empty wrap"
  >
    <template v-if="failed"
      ><h2>Live-Umfragen konnten nicht geladen werden</h2>
      <p>Bitte prüfe Verbindung, Extension-Key und Berechtigungen.</p>
      <button @click="init">Erneut versuchen</button></template
    >
    <template v-else-if="!ready">Live-Umfragen werden geladen …</template>
    <template v-else-if="role === 'setup'"
      ><h1>Live-Umfragen einrichten</h1>
      <p>
        Es werden die fehlenden Kategorien „Vorlagen“, „Durchführungen“ und „Live“ eingerichtet. Prüfe vorher,
        ob du alle bestehenden Kategorien sehen darfst.
      </p>
      <p>
        Gäste benötigen danach die Modulansicht und ausschließlich für Live die Kategorieansicht und das
        Recht, Einträge anzulegen.
      </p>
      <button
        class="primary"
        :disabled="working"
        @click="
          action(async () => {
            await setup()
            await init()
          })
        "
      >
        Kategorien einrichten
      </button></template
    >
    <template v-else
      ><h2>Live-Umfragen</h2>
      <p>
        Für die Teilnahme bitte den QR-Code der Veranstaltung scannen. Für die Verwaltung sind weitere Rechte
        nötig.
      </p></template
    >
  </div>
  <RouterView v-else v-slot="{ Component }"
    ><component :is="Component" :key="String(route.name) + String(route.params.session || '')"
  /></RouterView>
  <div v-if="message" class="error toast" role="alert">
    {{ message }} <button @click="message = ''">Schließen</button>
  </div>
</template>
