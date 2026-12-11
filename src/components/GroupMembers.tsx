import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useReactions } from '../context/ReactionsContext';
import { useConfirm } from './ConfirmDialog';
import { Group } from '../types';
import { errorMessage } from '../supabase/errors';
import { cn } from '../utils/cn';
import { CARD } from '../utils/ui';

interface Props {
  group: Group;
  onJoinGroup: () => void;
  onCreateGroup: () => void;
}

export const GroupMembers: React.FC<Props> = ({ group, onJoinGroup, onCreateGroup }) => {
  const { userProfile, leaveGroup, removeMember, transferOwnership, regenerateGroupCode, deleteGroup } = useAuth();
  const { members } = useReactions();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  const isOwner = group.ownerId === userProfile?.id;

  const run = async (question: Parameters<typeof confirm>[0], action: () => Promise<unknown>) => {
    if (!(await confirm(question))) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err, "No s'ha pogut completar l'acció."));
    } finally {
      setBusy(false);
    }
  };

  const linkBtn =
    'text-xs font-semibold px-2 py-1 rounded-soft border-thin border-line hover:bg-stone-50 text-stone-700 transition disabled:opacity-50';

  return (
    <div className={cn(CARD, 'p-5 sm:p-7')}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="text-sm font-semibold text-stone-800 flex items-center gap-2">
          <Users className="w-4 h-4 text-accent" />
          Membres ({group.memberUids.length})
        </h3>

        <div className="flex gap-2">
          <button
            onClick={onJoinGroup}
            className="px-3.5 py-1.5 rounded-control ring-thin ring-line hover:bg-stone-100 text-xs font-semibold text-stone-700 transition-colors"
          >
            + Unir-se a un altre grup
          </button>
          <button
            onClick={onCreateGroup}
            className="px-3 py-1.5 rounded-inner bg-inverse hover:opacity-90 text-on-inverse text-xs font-semibold transition"
          >
            + Crear nou grup
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-3 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}

      <div className="divide-y divide-stone-100">
        {group.memberUids.map((uid, index) => {
          const isCurrent = uid === userProfile?.id;
          const isGroupOwner = uid === group.ownerId;
          const info = members[uid];
          const name = info?.nickname ?? (isGroupOwner ? group.ownerName : null) ?? `Membre ${index + 1}`;
          return (
            <div key={uid} className="py-3 flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 rounded-inner bg-accent-soft flex items-center justify-center text-lg">
                {info?.avatar ?? (isCurrent ? userProfile?.avatar : null) ?? '👤'}
              </div>

              {/* Al mòbil els botons van sota el nom, perquè un nom llarg no els faci desbordar */}
              <div className="min-w-0 flex-1 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                <div className="min-w-0 text-sm font-semibold text-stone-900 flex items-center gap-2">
                  <span className="truncate">{isCurrent ? `${name} (Tu)` : name}</span>
                  {isGroupOwner && (
                    <span className="shrink-0 text-xs uppercase font-semibold px-2 py-0.5 rounded-soft bg-accent-soft text-accent-ink">
                      Creador
                    </span>
                  )}
                </div>

                <div className="flex gap-1.5 shrink-0 empty:hidden">
                  {isOwner && !isCurrent && (
                    <>
                      <button
                        disabled={busy}
                        className={linkBtn}
                        onClick={() =>
                          run(
                            {
                              message: `Vols cedir el grup "${group.name}" a ${name}?`,
                              details: 'Deixaràs de ser-ne el creador.',
                              confirmLabel: 'Cedir grup',
                            },
                            () => transferOwnership(group.id, uid),
                          )
                        }
                      >
                        Cedir grup
                      </button>
                      <button
                        disabled={busy}
                        className={cn(linkBtn, 'text-red-600')}
                        onClick={() =>
                          run({ message: `Vols expulsar ${name} del grup?`, confirmLabel: 'Expulsar', destructive: true }, () =>
                            removeMember(group.id, uid),
                          )
                        }
                      >
                        Expulsar
                      </button>
                    </>
                  )}
                  {isCurrent && !isOwner && (
                    <button
                      disabled={busy}
                      className={cn(linkBtn, 'text-red-600')}
                      onClick={() =>
                        run({ message: `Vols sortir del grup "${group.name}"?`, confirmLabel: 'Sortir', destructive: true }, () =>
                          leaveGroup(group.id),
                        )
                      }
                    >
                      Sortir del grup
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isOwner && (
        <div className="mt-4 pt-4 border-t border-stone-100 flex gap-2 flex-wrap">
          <button
            disabled={busy}
            className={linkBtn}
            onClick={() =>
              run(
                {
                  message: "Vols generar un codi d'invitació nou?",
                  details: 'El codi actual deixarà de funcionar.',
                  confirmLabel: 'Generar',
                },
                () => regenerateGroupCode(group.id),
              )
            }
          >
            Generar un codi nou
          </button>
          <button
            disabled={busy}
            className={cn(linkBtn, 'text-red-600')}
            onClick={() =>
              run(
                {
                  message: `Vols esborrar el grup "${group.name}"?`,
                  details: "S'eliminaran per a tothom els seus restaurants, desitjats i alertes.",
                  confirmLabel: 'Esborrar el grup',
                  destructive: true,
                },
                () => deleteGroup(group.id),
              )
            }
          >
            Esborrar el grup
          </button>
        </div>
      )}
    </div>
  );
};
