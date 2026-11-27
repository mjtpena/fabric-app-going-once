import { date, decimal, entity, int, role, text, uuid } from '@microsoft/rayfin-core';

@entity()
@role('authenticated', 'read')
@role('authenticated', 'create', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
@role('authenticated', 'update', {
  policy: (claims, item) => claims.sub.eq(item.organiserSub),
  exclude: ['organiserSub', 'auctionId'],
})
@role('authenticated', 'delete', { policy: (claims, item) => claims.sub.eq(item.organiserSub) })
export class Lot {
  @uuid() id!: string;
  @uuid() auctionId!: string;
  @text({ max: 120 }) organiserSub!: string;
  @text({ min: 3, max: 80 }) title!: string;
  @text({ max: 400 }) blurb!: string;
  @text({ max: 120, optional: true }) donorSub?: string;
  @text({ max: 80 }) donorName!: string;
  @decimal() retailValue!: number;
  @decimal() startPrice!: number;
  @decimal({ optional: true }) buyNow?: number;
  @date() closesAt!: Date;
  @int() seed!: number;
}
