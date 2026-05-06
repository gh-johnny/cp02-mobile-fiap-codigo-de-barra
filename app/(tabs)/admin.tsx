import { LinearGradient } from 'expo-linear-gradient';
import { Pencil, Plus, Shield, Trash2, User as UserIcon } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DS } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { User, UserRole } from '@/models/User';
import { UserService } from '@/services/UserService';

function getInitials(user: User): string {
  const name = user.displayName || user.email;
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function avatarColor(user: User): string {
  const colors = ['#A78BFA', '#F472B6', '#34D399', '#60A5FA', '#FBBF24', '#F87171', '#38BDF8'];
  let hash = 0;
  for (const c of user.id) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffff;
  return colors[hash % colors.length];
}

export default function AdminScreen() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);

  const loadUsers = useCallback(async () => {
    const all = await UserService.getAll();
    setUsers(all);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleDelete(target: User) {
    if (target.id === currentUser?.id) {
      Alert.alert('Ação inválida', 'Você não pode excluir sua própria conta.');
      return;
    }
    Alert.alert('Excluir usuário', `Deseja excluir "${target.email}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await UserService.delete(target.id);
          setSelectedUser(null);
          await loadUsers();
        },
      },
    ]);
  }

  return (
    <LinearGradient colors={DS.gradient.background} locations={[0, 0.3, 1]} style={styles.gradient}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Usuários</Text>
        <Pressable style={styles.addBtn} onPress={() => setAddModalOpen(true)}>
          <LinearGradient
            colors={DS.gradient.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.addBtnGradient}
          >
            <Plus size={16} color="#fff" strokeWidth={2.5} />
            <Text style={styles.addBtnText}>Novo</Text>
          </LinearGradient>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {users.map((u) => (
          <Pressable key={u.id} style={styles.avatarWrap} onPress={() => setSelectedUser(u)}>
            <View style={[styles.circle, { backgroundColor: avatarColor(u) }]}>
              <Text style={styles.initials}>{getInitials(u)}</Text>
              {u.role === 'admin' && (
                <View style={styles.adminBadge}>
                  <Shield size={10} color="#fff" fill="#fff" strokeWidth={0} />
                </View>
              )}
            </View>
            <Text style={styles.avatarName} numberOfLines={1}>
              {u.displayName}
            </Text>
            <Text style={styles.avatarRole}>{u.role === 'admin' ? 'Admin' : 'Usuário'}</Text>
          </Pressable>
        ))}

        {users.length === 0 && (
          <Text style={styles.emptyText}>Nenhum usuário encontrado.</Text>
        )}
      </ScrollView>

      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          isSelf={selectedUser.id === currentUser?.id}
          onClose={() => setSelectedUser(null)}
          onEdit={() => {
            setEditTarget(selectedUser);
            setSelectedUser(null);
          }}
          onDelete={() => void handleDelete(selectedUser)}
        />
      )}

      {addModalOpen && (
        <AddUserModal
          onClose={() => setAddModalOpen(false)}
          onSaved={async () => {
            setAddModalOpen(false);
            await loadUsers();
          }}
        />
      )}

      {editTarget && (
        <EditUserModal
          user={editTarget}
          isSelf={editTarget.id === currentUser?.id}
          onClose={() => setEditTarget(null)}
          onSaved={async () => {
            setEditTarget(null);
            await loadUsers();
          }}
        />
      )}
    </LinearGradient>
  );
}

function UserDetailModal({
  user,
  isSelf,
  onClose,
  onEdit,
  onDelete,
}: {
  user: User;
  isSelf: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <ModalSheet title="" onClose={onClose}>
      <View style={d.avatarSection}>
        <View style={[d.bigCircle, { backgroundColor: avatarColor(user) }]}>
          <Text style={d.bigInitials}>{getInitials(user)}</Text>
        </View>
        <Text style={d.name}>{user.displayName}</Text>
        <View style={[d.rolePill, user.role === 'admin' && d.rolePillAdmin]}>
          {user.role === 'admin'
            ? <Shield size={12} color={DS.colors.primary} strokeWidth={2} />
            : <UserIcon size={12} color={DS.colors.textMuted} strokeWidth={2} />
          }
          <Text style={[d.rolePillText, user.role === 'admin' && d.rolePillTextAdmin]}>
            {user.role === 'admin' ? 'Administrador' : 'Usuário'}
          </Text>
        </View>
        <Text style={d.email}>{user.email}</Text>
        <Text style={d.since}>
          Desde {new Date(user.createdAt).toLocaleDateString('pt-BR')}
        </Text>
      </View>

      <View style={d.actions}>
        <Pressable style={d.editBtn} onPress={onEdit}>
          <Pencil size={16} color={DS.colors.primary} strokeWidth={2} />
          <Text style={d.editBtnText}>Editar</Text>
        </Pressable>
        {!isSelf && (
          <Pressable style={d.deleteBtn} onPress={onDelete}>
            <Trash2 size={16} color={DS.colors.error} strokeWidth={2} />
            <Text style={d.deleteBtnText}>Excluir</Text>
          </Pressable>
        )}
      </View>
    </ModalSheet>
  );
}

function AddUserModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [busy, setBusy] = useState(false);

  async function handleSave() {
    if (!email.trim() || !password) {
      Alert.alert('Atenção', 'E-mail e senha são obrigatórios.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erro', 'Senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      await UserService.create(email.trim(), password, role, displayName.trim() || undefined);
      await onSaved();
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao criar usuário.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalSheet title="Novo usuário" onClose={onClose}>
      <LabeledInput label="E-mail *" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <LabeledInput label="Nome (opcional)" value={displayName} onChangeText={setDisplayName} />
      <LabeledInput label="Senha * (mín. 6 caracteres)" value={password} onChangeText={setPassword} secureTextEntry />
      <Text style={m.label}>Função</Text>
      <View style={m.roleRow}>
        {(['user', 'admin'] as UserRole[]).map((r) => (
          <Pressable key={r} style={[m.roleOption, role === r && m.roleOptionActive]} onPress={() => setRole(r)}>
            <Text style={[m.roleOptionText, role === r && m.roleOptionTextActive]}>
              {r === 'admin' ? 'Admin' : 'Usuário'}
            </Text>
          </Pressable>
        ))}
      </View>
      <GradientSaveButton label={busy ? 'Salvando...' : 'Criar usuário'} onPress={handleSave} disabled={busy} />
    </ModalSheet>
  );
}

function EditUserModal({
  user,
  isSelf,
  onClose,
  onSaved,
}: {
  user: User;
  isSelf: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [role, setRole] = useState<UserRole>(user.role);
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSave() {
    setBusy(true);
    try {
      await UserService.updateDisplayName(user.id, displayName.trim() || user.email.split('@')[0]);
      if (!isSelf) await UserService.updateRole(user.id, role);
      if (newPassword) {
        if (newPassword.length < 6) {
          Alert.alert('Erro', 'Nova senha deve ter pelo menos 6 caracteres.');
          setBusy(false);
          return;
        }
        await UserService.updatePassword(user.id, newPassword);
      }
      await onSaved();
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao atualizar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalSheet title="Editar usuário" onClose={onClose}>
      <Text style={m.emailLabel}>{user.email}</Text>
      <LabeledInput label="Nome" value={displayName} onChangeText={setDisplayName} />
      {!isSelf && (
        <>
          <Text style={m.label}>Função</Text>
          <View style={m.roleRow}>
            {(['user', 'admin'] as UserRole[]).map((r) => (
              <Pressable key={r} style={[m.roleOption, role === r && m.roleOptionActive]} onPress={() => setRole(r)}>
                <Text style={[m.roleOptionText, role === r && m.roleOptionTextActive]}>
                  {r === 'admin' ? 'Admin' : 'Usuário'}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      <LabeledInput
        label="Nova senha (deixe em branco para manter)"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
        placeholder="Nova senha..."
      />
      <GradientSaveButton label={busy ? 'Salvando...' : 'Salvar'} onPress={handleSave} disabled={busy} />
    </ModalSheet>
  );
}

function ModalSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={m.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={m.sheet}>
          <View style={m.handle} />
          {title ? <Text style={m.title}>{title}</Text> : null}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={m.form}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function LabeledInput({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'email-address' | 'default';
  autoCapitalize?: 'none' | 'sentences';
  placeholder?: string;
}) {
  return (
    <>
      <Text style={m.label}>{label}</Text>
      <TextInput
        style={m.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType ?? 'default'}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        placeholder={placeholder ?? label.replace(' *', '').replace(' (opcional)', '')}
        placeholderTextColor={DS.colors.textMuted}
      />
    </>
  );
}

function GradientSaveButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ opacity: disabled ? 0.6 : 1, marginTop: 8 }}>
      <LinearGradient
        colors={DS.gradient.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={m.saveBtn}
      >
        <Text style={m.saveBtnText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  headerBar: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 22, fontFamily: DS.font.bold, color: DS.colors.text },
  addBtn: { borderRadius: DS.radius.pill, overflow: 'hidden' },
  addBtnGradient: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10 },
  addBtnText: { color: '#fff', fontSize: 14, fontFamily: DS.font.semiBold },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 120,
    gap: 16,
  },
  avatarWrap: {
    width: '30%',
    alignItems: 'center',
    gap: 6,
  },
  circle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  initials: {
    fontSize: 24,
    fontFamily: DS.font.bold,
    color: '#fff',
  },
  adminBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: DS.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarName: {
    fontSize: 12,
    fontFamily: DS.font.semiBold,
    color: DS.colors.text,
    textAlign: 'center',
  },
  avatarRole: {
    fontSize: 10,
    fontFamily: DS.font.regular,
    color: DS.colors.textMuted,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: 40,
    fontSize: 14,
    fontFamily: DS.font.regular,
    color: DS.colors.textMuted,
    width: '100%',
  },
});

const d = StyleSheet.create({
  avatarSection: { alignItems: 'center', paddingVertical: 8, gap: 6 },
  bigCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  bigInitials: { fontSize: 36, fontFamily: DS.font.bold, color: '#fff' },
  name: { fontSize: 20, fontFamily: DS.font.bold, color: DS.colors.text },
  email: { fontSize: 13, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  since: { fontSize: 11, fontFamily: DS.font.regular, color: DS.colors.textMuted },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: DS.radius.pill,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: DS.colors.border,
  },
  rolePillAdmin: { backgroundColor: '#E8FFF6', borderColor: DS.colors.primary },
  rolePillText: { fontSize: 12, fontFamily: DS.font.semiBold, color: DS.colors.textMuted },
  rolePillTextAdmin: { color: DS.colors.primary },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    paddingBottom: 8,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: DS.radius.md,
    borderWidth: 1.5,
    borderColor: DS.colors.primary,
  },
  editBtnText: { fontSize: 15, fontFamily: DS.font.semiBold, color: DS.colors.primary },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: DS.radius.md,
    borderWidth: 1.5,
    borderColor: DS.colors.error,
  },
  deleteBtnText: { fontSize: 15, fontFamily: DS.font.semiBold, color: DS.colors.error },
});

const m = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: DS.colors.surface,
    borderTopLeftRadius: DS.radius.xl,
    borderTopRightRadius: DS.radius.xl,
    maxHeight: '85%',
    paddingTop: 12,
    borderWidth: 1,
    borderColor: DS.colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 20, fontFamily: DS.font.bold, color: DS.colors.text, paddingHorizontal: 24, marginBottom: 4 },
  emailLabel: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, paddingHorizontal: 24, marginBottom: 4 },
  form: { paddingHorizontal: 24, paddingBottom: 40, gap: 8 },
  label: { fontSize: 13, fontFamily: DS.font.semiBold, color: DS.colors.textMuted, marginTop: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: DS.colors.border,
    borderRadius: DS.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: DS.font.regular,
    color: DS.colors.text,
  },
  roleRow: { flexDirection: 'row', gap: 8 },
  roleOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: DS.radius.md,
    borderWidth: 1.5,
    borderColor: DS.colors.border,
    alignItems: 'center',
  },
  roleOptionActive: { borderColor: DS.colors.primary, backgroundColor: '#E8FFF6' },
  roleOptionText: { fontSize: 14, fontFamily: DS.font.semiBold, color: DS.colors.textMuted },
  roleOptionTextActive: { color: DS.colors.primary },
  saveBtn: { borderRadius: DS.radius.md, paddingVertical: 16, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 16, fontFamily: DS.font.semiBold },
});
