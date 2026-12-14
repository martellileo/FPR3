import { PartialType } from '@nestjs/mapped-types';
import { CreateChamadogDto } from './create-chamadog.dto';

export class UpdateChamadogDto extends PartialType(CreateChamadogDto) {}
