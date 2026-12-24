export interface ApiKeyDto {
  readonly id: number;
  readonly name: string;
  readonly key: string;
  readonly factory_id: string;
  readonly created_by_name: string;
  readonly created_at: string;
}

export interface ApiKeyRecord {
  readonly id: number;
  readonly name: string;
  readonly key: string;
  readonly factoryId: string;
  readonly createdByName: string;
  readonly createdAt: string;
}

export interface CreateApiKeyRequestDto {
  readonly name: string;
}

export const ApiKeyCodec = {
  fromApi(dto: ApiKeyDto): ApiKeyRecord {
    return {
      id: dto.id,
      name: dto.name,
      key: dto.key,
      factoryId: dto.factory_id,
      createdByName: dto.created_by_name,
      createdAt: dto.created_at,
    };
  },
  toCreate(name: string): CreateApiKeyRequestDto {
    return { name };
  },
};
