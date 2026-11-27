import { date, decimal, entity, int, role, text, uuid } from '@microsoft/rayfin-core';

@entity()
@role('authenticated', 'read')
@role('authenticated', 'create', { policy: (claims, item) => claims.sub.eq(item.bidderSub) })
export class Bid {
  @uuid() id!: string;
  @uuid() lotId!: string;
  @uuid() auctionId!: string;
  @text({ max: 120 }) bidderSub!: string;
  @int() paddle!: number;
  @decimal() amount!: number;
  @date() placedAt!: Date;
}
