import { date, decimal, entity, int, role, set, text, uuid } from '@microsoft/rayfin-core';

@entity()
@role('authenticated', 'read')
@role('authenticated', 'create', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
@role('authenticated', 'update', {
  policy: (claims, item) => claims.sub.eq(item.organiserSub),
  exclude: ['organiserSub'],
})
@role('authenticated', 'delete', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
export class Auction {
  @uuid() id!: string;
  @text({ min: 3, max: 80 }) name!: string;
  @text({ max: 80 }) charity!: string;
  @date() closesAt!: Date;
  @int() softCloseMin!: number;
  @int() extendMin!: number;
  @int() maxExtendMin!: number;
  @decimal() matchCap!: number;
  @decimal() matchRatio!: number;
  @text({ max: 120 }) organiserSub!: string;
  @set('draft', 'open', 'closed', 'settled') status!: 'draft' | 'open' | 'closed' | 'settled';
}
