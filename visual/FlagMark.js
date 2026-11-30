import { StyleSheet, Text, View } from 'react-native'
import { theme } from './theme'

export function FlagMark({ compact = false }) {
  return (
    <View style={[styles.mark, compact && styles.compact]}>
      <View style={[styles.canton, compact && styles.compactCanton]}>
        {[0, 1, 2].map((row) => (
          <View key={row} style={[styles.starRow, compact && styles.compactStarRow]}>
            {[0, 1, 2, 3].map((star) => (
              <Text key={star} style={[styles.star, compact && styles.starCompact]}>✦</Text>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.stripes}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
          <View
            key={item}
            style={[styles.stripe, item % 2 === 0 ? styles.stripeRed : styles.stripeWhite]}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  mark: { width: 82, height: 52, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(30,42,54,0.12)', borderRadius: 4 },
  compact: { width: 56, height: 34 },
  canton: { position: 'absolute', left: 0, top: 0, zIndex: 1, width: 40, height: 29, paddingVertical: 1, justifyContent: 'space-around', backgroundColor: theme.navy },
  starRow: { height: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  star: { flex: 1, color: theme.white, fontSize: 8, lineHeight: 9, textAlign: 'center' },
  starCompact: { fontSize: 5, lineHeight: 6 },
  compactCanton: { width: 29, height: 20, paddingVertical: 0 },
  compactStarRow: { height: 6 },
  stripes: { flex: 1 },
  stripe: { flex: 1 },
  stripeRed: { backgroundColor: theme.red },
  stripeWhite: { backgroundColor: theme.white },
})
