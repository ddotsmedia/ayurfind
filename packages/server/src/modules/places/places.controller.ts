import {
  nearbyPlacesQuery,
  nearbyPlacesResponse,
  type NearbyPlacesQuery,
} from '@ayurfind/contracts';
import { Controller, Get, Inject, Query, SerializeOptions } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { PlacesService } from './places.service.js';

@Controller('v1/public/places')
@AllowAnonymous()
export class PlacesController {
  constructor(@Inject(PlacesService) private readonly places: PlacesService) {}

  @Get('nearby')
  @ApiOkResponse({ standardSchema: nearbyPlacesResponse })
  @SerializeOptions({ schema: nearbyPlacesResponse })
  nearby(@Query({ schema: nearbyPlacesQuery }) query: NearbyPlacesQuery) {
    return this.places.nearby(query);
  }
}
