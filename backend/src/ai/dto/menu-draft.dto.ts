import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export const MAKS_PANJANG_TEKS_AI = 500;

export class MenuDraftDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'teks harus berupa string' })
  @IsNotEmpty({ message: 'teks tidak boleh kosong' })
  @MinLength(5, { message: 'teks terlalu pendek (minimal 5 karakter)' })
  @MaxLength(MAKS_PANJANG_TEKS_AI, {
    message: `teks terlalu panjang (maksimal ${MAKS_PANJANG_TEKS_AI} karakter)`,
  })
  teks: string;
}
