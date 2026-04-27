import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import { GOAL_TEMPLATES } from '../constants/goalTemplates';
import { useTheme } from '../contexts/ThemeContext';

export default function TemplateSelector({ visible, onClose, onSelectTemplate }) {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('HEALTH');

  const handleSelectTemplate = (template) => {
    onSelectTemplate(template);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              ✨ Plantillas de Objetivos
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.closeButton, { color: theme.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Categorías */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {Object.entries(GOAL_TEMPLATES).map(([key, category]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.categoryTab,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  selectedCategory === key && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setSelectedCategory(key)}
              >
                <Text style={[
                  styles.categoryTabText,
                  { color: selectedCategory === key ? theme.text : theme.textSecondary }
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Plantillas */}
          <ScrollView style={styles.templatesScroll}>
            {GOAL_TEMPLATES[selectedCategory].templates.map((template) => (
              <TouchableOpacity
                key={template.id}
                style={[styles.templateCard, { backgroundColor: theme.background, borderColor: theme.border }]}
                onPress={() => handleSelectTemplate(template)}
              >
                <Text style={styles.templateIcon}>{template.icon}</Text>
                <View style={styles.templateInfo}>
                  <Text style={[styles.templateTitle, { color: theme.text }]}>
                    {template.title}
                  </Text>
                  <View style={styles.templateMeta}>
                    <Text style={[styles.templateMetaText, { color: theme.textSecondary }]}>
                      {template.type === 'BOOLEAN' ? 'Sí/No' : 
                       template.type === 'COUNTER' ? `Contador (${template.target})` : 
                       `Numérico (${template.target} ${template.unit})`}
                    </Text>
                    <Text style={[styles.templatePoints, { color: theme.gold }]}>
                      💎 {template.points} pts
                    </Text>
                  </View>
                  {template.canSyncHealth && (
                    <View style={[styles.syncBadge, { backgroundColor: theme.primary }]}>
                      <Text style={[styles.syncBadgeText, { color: theme.text }]}>
                        📱 Sincronizable
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Botón crear desde cero */}
          <TouchableOpacity
            style={[styles.customButton, { backgroundColor: theme.border }]}
            onPress={() => {
              onSelectTemplate(null);
              onClose();
            }}
          >
            <Text style={[styles.customButtonText, { color: theme.text }]}>
              ✏️ Crear objetivo personalizado
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 28,
    fontWeight: '300',
  },
  categoriesScroll: {
    marginBottom: 20,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  templatesScroll: {
    maxHeight: 400,
    marginBottom: 16,
  },
  templateCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  templateIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  templateInfo: {
    flex: 1,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  templateMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  templateMetaText: {
    fontSize: 12,
  },
  templatePoints: {
    fontSize: 12,
    fontWeight: '600',
  },
  syncBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  syncBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  customButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  customButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});