export type DiscordApprovalEntity = 'quote' | 'contract' | 'kickoff';
export type DiscordApprovalIntent = 'approve' | 'reject';

export interface DiscordApprovalAction {
  intent: DiscordApprovalIntent;
  entity: DiscordApprovalEntity;
  entityId: string;
}

export function buildDiscordApprovalCustomId(action: DiscordApprovalAction) {
  return `${action.intent}_${action.entity}:${action.entityId}`;
}

export function parseDiscordApprovalCustomId(customId: string): DiscordApprovalAction | null {
  const match = customId.match(/^(approve|reject)_(quote|contract|kickoff):(.+)$/);
  if (!match) return null;

  return {
    intent: match[1] as DiscordApprovalIntent,
    entity: match[2] as DiscordApprovalEntity,
    entityId: match[3],
  };
}

export function buildDiscordApprovalButtons(entity: DiscordApprovalEntity, entityId: string) {
  return [
    {
      type: 1,
      components: [
        {
          type: 2,
          style: 3,
          label: 'Approve',
          custom_id: buildDiscordApprovalCustomId({
            intent: 'approve',
            entity,
            entityId,
          }),
        },
        {
          type: 2,
          style: 4,
          label: 'Reject',
          custom_id: buildDiscordApprovalCustomId({
            intent: 'reject',
            entity,
            entityId,
          }),
        },
      ],
    },
  ];
}
