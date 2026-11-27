import { boolean, date, decimal, entity, role, text, uuid } from '@microsoft/rayfin-core';

@entity()
@role('authenticated', 'read')
@role('authenticated', 'create', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
@role('authenticated', 'update', {
  policy: (claims, item) => claims.sub.eq(item.organiserSub),
  exclude: ['organiserSub', 'auctionId', 'lotId'],
})
@role('authenticated', 'delete', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
export class Settlement {
  @uuid() id!: string;
  @uuid() lotId!: string;
  @uuid() auctionId!: string;
  @text({ max: 120 }) organiserSub!: string;
  @text({ max: 120 }) winnerSub!: string;
  @decimal() hammer!: number;
  @boolean() paid!: boolean;
  @date({ optional: true }) paidAt?: Date;
  @decimal() matched!: number;
}
