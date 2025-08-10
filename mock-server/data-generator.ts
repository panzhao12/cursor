import { MockDataSchema, GeneratedData } from './types'
import * as _ from 'lodash'

export class DataGenerator {
  private static instance: DataGenerator
  private seed: number = 12345

  public static getInstance(): DataGenerator {
    if (!DataGenerator.instance) {
      DataGenerator.instance = new DataGenerator()
    }
    return DataGenerator.instance
  }

  private constructor() {}

  public setSeed(seed: number): void {
    this.seed = seed
  }

  private seededRandom(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280
    return this.seed / 233280
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(this.seededRandom() * (max - min + 1)) + min
  }

  private randomFloat(min: number, max: number): number {
    return this.seededRandom() * (max - min) + min
  }

  private randomString(length: number = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(this.seededRandom() * chars.length))
    }
    return result
  }

  private randomEmail(): string {
    const domains = ['example.com', 'test.org', 'demo.net', 'sample.io']
    const name = this.randomString(8).toLowerCase()
    const domain = domains[Math.floor(this.seededRandom() * domains.length)]
    return `${name}@${domain}`
  }

  private randomName(): string {
    const firstNames = ['John', 'Jane', 'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry']
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez']
    
    const firstName = firstNames[Math.floor(this.seededRandom() * firstNames.length)]
    const lastName = lastNames[Math.floor(this.seededRandom() * lastNames.length)]
    
    return `${firstName} ${lastName}`
  }

  private randomDate(start?: Date, end?: Date): Date {
    const startDate = start || new Date(2020, 0, 1)
    const endDate = end || new Date()
    const timeDiff = endDate.getTime() - startDate.getTime()
    const randomTime = this.seededRandom() * timeDiff
    return new Date(startDate.getTime() + randomTime)
  }

  private randomPhone(): string {
    const areaCode = this.randomInt(100, 999)
    const exchange = this.randomInt(100, 999)
    const number = this.randomInt(1000, 9999)
    return `(${areaCode}) ${exchange}-${number}`
  }

  private randomAddress(): string {
    const streetNumbers = this.randomInt(1, 9999)
    const streets = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Blvd', 'Elm Dr', 'Maple Way', 'First St', 'Second Ave']
    const street = streets[Math.floor(this.seededRandom() * streets.length)]
    return `${streetNumbers} ${street}`
  }

  private generateByFormat(format: string): any {
    switch (format.toLowerCase()) {
      case 'email':
        return this.randomEmail()
      case 'name':
      case 'fullname':
        return this.randomName()
      case 'firstname':
        return ['John', 'Jane', 'Alice', 'Bob', 'Charlie', 'Diana'][Math.floor(this.seededRandom() * 6)]
      case 'lastname':
        return ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'][Math.floor(this.seededRandom() * 6)]
      case 'phone':
        return this.randomPhone()
      case 'address':
        return this.randomAddress()
      case 'url':
        return `https://example-${this.randomString(5).toLowerCase()}.com`
      case 'uuid':
        return `${this.randomString(8)}-${this.randomString(4)}-${this.randomString(4)}-${this.randomString(4)}-${this.randomString(12)}`
      case 'color':
        return `#${Math.floor(this.seededRandom() * 16777215).toString(16).padStart(6, '0')}`
      case 'currency':
        return `$${this.randomFloat(1, 1000).toFixed(2)}`
      default:
        return this.randomString()
    }
  }

  public generate(schema: MockDataSchema): any {
    if (schema.custom) {
      return schema.custom()
    }

    switch (schema.type) {
      case 'string':
        if (schema.format) {
          return this.generateByFormat(schema.format)
        }
        if (schema.pattern) {
          // Simple pattern support (just for demo)
          return this.randomString(schema.length || 10)
        }
        return this.randomString(schema.length || 10)

      case 'number':
        const min = schema.min || 0
        const max = schema.max || 100
        return this.randomFloat(min, max)

      case 'boolean':
        return this.seededRandom() > 0.5

      case 'date':
        return this.randomDate().toISOString()

      case 'enum':
        if (schema.values && schema.values.length > 0) {
          return schema.values[Math.floor(this.seededRandom() * schema.values.length)]
        }
        return null

      case 'array':
        const count = schema.max || 5
        const items = []
        for (let i = 0; i < count; i++) {
          if (schema.items) {
            items.push(this.generate(schema.items))
          }
        }
        return items

      case 'object':
        const obj: GeneratedData = {}
        if (schema.properties) {
          for (const [key, propSchema] of Object.entries(schema.properties)) {
            if (!propSchema.required || this.seededRandom() > 0.2) { // 80% chance for optional fields
              obj[key] = this.generate(propSchema)
            }
          }
        }
        return obj

      case 'nested':
        // For deeply nested objects
        if (schema.properties) {
          return this.generate({ type: 'object', properties: schema.properties })
        }
        return {}

      default:
        return null
    }
  }

  public generateList(schema: MockDataSchema, count: number): any[] {
    const items = []
    for (let i = 0; i < count; i++) {
      items.push(this.generate(schema))
    }
    return items
  }
}