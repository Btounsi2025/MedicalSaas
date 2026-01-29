# Medical SaaS Implementation Guide

**Application**: Medical Office Management System
**Architecture**: Multi-Tenant SaaS 
**Version**: 1.0
**Last Updated**: January 2026

---

## Table of Contents

1. [Business Analysis](#1-business-analysis)
2. [Multi-Tenant Structure](#2-multi-tenant-structure)
3. [Database Schema (Prisma)](#3-database-schema-prisma)
4. [Error Codes System](#4-error-codes-system)
5. [Backend Implementation](#5-backend-implementation)
6. [Frontend Implementation](#6-frontend-implementation)
7. [Module Specifications](#7-module-specifications)
8. [API Endpoints Reference](#8-api-endpoints-reference)

---

## 1. Business Analysis

### 1.1 System Overview

A multi-tenant SaaS platform for managing medical practices (cabinets médicaux). Each medical office operates independently with isolated data.

### 1.2 Tenant Model

```
Tenant = Customer = Medical Office (Cabinet Médical)
- Generalist (Médecin Généraliste)
- Psychiatrist (Psychiatre)
- Dermatologist (Dermatologue)
- Pediatrician (Pédiatre)
- etc.
```

### 1.3 User Roles

| Role | French Label | Responsibilities |
|------|--------------|------------------|
| `super_admin` | Super Administrateur | Manage all customers (medical offices) across platform |
| `admin` | Médecin (Docteur) | Medical consultations, patient records, prescriptions |
| `secretary` | Secrétaire | Appointments, billing, patient registration, administrative |

### 1.4 Core Business Entities

#### **Patients**
- Personal information (name, birthDate, phone, email, address)
- Medical information (allergies, antecedents, bloodType)
- Administrative (socialSecurityNumber, mutuelle)
- Status (active/inactive)

#### **Rendez-vous (Appointments)**
- Scheduling (date, time, duration)
- Status tracking (scheduled → confirmed → completed/cancelled/noShow)
- Link to patient
- Type (consultation, followUp, emergency, administrative)
- Notes

#### **Billing (Facturation)**
- Invoice generation from appointments
- Payment tracking (pending → paid → cancelled)
- Payment methods (cash, card, check, transfer, mutuelle)
- Amount, date, reference number

### 1.5 User Workflows

#### **Secretary Workflow**
```
1. Register new patient → Patient module
2. Schedule appointment → Rendez-vous module
3. Confirm appointment (call patient) → Rendez-vous module
4. Patient arrives → Mark as "in_waiting"
5. After consultation → Generate invoice → Billing module
6. Process payment → Billing module
```

#### **Doctor (Admin) Workflow**
```
1. View today's appointments → Dashboard
2. Call next patient → Start consultation
3. View patient history → Patient module
4. Add consultation notes → Patient/Consultation
5. Complete appointment → Rendez-vous module
6. (Optional) View billing summary → Billing module (read-only stats)
```

### 1.6 Permission Matrix

| Feature | Admin (Doctor) | Secretary |
|---------|----------------|-----------|
| **Patients** | Full CRUD + Medical data | CRUD (no medical data) |
| **Appointments** | View, Complete, Cancel | Full CRUD |
| **Billing** | View stats only | Full CRUD |
| **Consultations** | Full CRUD | View only |

---

## 2. Multi-Tenant Structure

### 2.1 Entity Classification

#### **Tenant-Scoped Entities** (have `customerId` FK)

| Entity | Purpose |
|--------|---------|
| `User` | App users (admin=doctor, secretary) |
| `Patient` | Patients of the medical office |
| `Appointment` | Scheduled appointments |
| `Invoice` | Billing invoices |
| `Consultation` | Medical consultation records (doctor only) |

#### **Shared Entities** (common to all tenants)

| Entity | Purpose |
|--------|---------|
| `AppointmentType` | Types: consultation, followUp, emergency |
| `PaymentMethod` | Methods: cash, card, check, transfer |

#### **Root Entity**

| Entity | Purpose |
|--------|---------|
| `Customer` | Medical office (cabinet médical) |

### 2.2 Data Isolation Rules

```typescript
// All queries MUST filter by customerId
const patients = await prisma.patient.findMany({
  where: { customerId: user.customerId }
});

// Ownership validation on every write operation
if (patient.customerId !== user.customerId) {
  throw new ForbiddenException('Access denied');
}
```

### 2.3 JWT Token Structure

```typescript
{
  sub: user.id,
  email: user.email,
  role: UserRole,           // super_admin | admin | secretary
  customerId: string | null // null for super_admin
}
```

---

## 3. Database Schema (Prisma)

### 3.1 Complete Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ========================================
// MULTI-TENANT ROOT
// ========================================

model Customer {
  id               String             @id @default(uuid())
  name             String             // Cabinet name
  email            String             @unique
  phone            String
  address          String?
  specialty        MedicalSpecialty   // generalist, psychiatrist, etc.
  subscriptionTier SubscriptionTier   @map("subscription_tier")
  status           SubscriptionStatus
  startDate        DateTime           @map("start_date")
  endDate          DateTime?          @map("end_date")
  maxUsers         Int                @map("max_users")
  createdAt        DateTime           @default(now()) @map("created_at")
  updatedAt        DateTime           @updatedAt @map("updated_at")

  // Relations
  users        User[]
  patients     Patient[]
  appointments Appointment[]
  invoices     Invoice[]

  @@map("customers")
}

enum MedicalSpecialty {
  generalist
  psychiatrist
  dermatologist
  pediatrician
  cardiologist
  gynecologist
  ophthalmologist
  dentist
  other
}

enum SubscriptionTier {
  basic
  premium
}

enum SubscriptionStatus {
  trial
  active
  suspended
  cancelled
  expired
}

// ========================================
// USER MANAGEMENT
// ========================================

model User {
  id         String   @id @default(uuid())
  customerId String?  @map("customer_id")
  email      String   @unique
  password   String
  firstName  String   @map("first_name")
  lastName   String   @map("last_name")
  phone      String?
  role       UserRole
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  // Relations
  customer            Customer?      @relation(fields: [customerId], references: [id], onDelete: Cascade)
  appointmentsCreated Appointment[]  @relation("CreatedBy")
  invoicesCreated     Invoice[]      @relation("InvoiceCreatedBy")

  @@index([customerId])
  @@map("users")
}

enum UserRole {
  super_admin
  admin       // Doctor
  secretary
}

// ========================================
// PATIENT MODULE
// ========================================

model Patient {
  id                   String        @id @default(uuid())
  customerId           String        @map("customer_id")

  // Personal Information
  firstName            String        @map("first_name")
  lastName             String        @map("last_name")
  birthDate            DateTime      @map("birth_date")
  gender               Gender
  phone                String
  email                String?
  address              String?
  city                 String?
  postalCode           String?       @map("postal_code")

  // Administrative
  socialSecurityNumber String?       @map("social_security_number")
  mutuelle             String?       // Health insurance name
  mutuelleMemberNumber String?       @map("mutuelle_member_number")

  // Medical (Doctor access only)
  bloodType            BloodType?    @map("blood_type")
  allergies            String?       @db.Text
  antecedents          String?       @db.Text // Medical history
  currentMedications   String?       @map("current_medications") @db.Text

  // Status
  status               PatientStatus @default(active)
  notes                String?       @db.Text

  createdAt            DateTime      @default(now()) @map("created_at")
  updatedAt            DateTime      @updatedAt @map("updated_at")

  // Relations
  customer     Customer      @relation(fields: [customerId], references: [id], onDelete: Cascade)
  appointments Appointment[]
  invoices     Invoice[]

  @@unique([customerId, socialSecurityNumber])
  @@index([customerId])
  @@index([lastName, firstName])
  @@map("patients")
}

enum Gender {
  male
  female
  other
}

enum BloodType {
  A_positive
  A_negative
  B_positive
  B_negative
  AB_positive
  AB_negative
  O_positive
  O_negative
}

enum PatientStatus {
  active
  inactive
  deceased
}

// ========================================
// APPOINTMENT MODULE (RENDEZ-VOUS)
// ========================================

model Appointment {
  id           String            @id @default(uuid())
  customerId   String            @map("customer_id")
  patientId    String            @map("patient_id")
  createdById  String            @map("created_by_id")

  // Scheduling
  dateTime     DateTime          @map("date_time")
  duration     Int               @default(30) // Minutes
  type         AppointmentType

  // Status
  status       AppointmentStatus @default(scheduled)

  // Details
  reason       String?           // Reason for visit
  notes        String?           @db.Text

  // Consultation (filled by doctor after completion)
  diagnosis          String?     @db.Text
  prescription       String?     @db.Text
  consultationNotes  String?     @map("consultation_notes") @db.Text
  completedAt        DateTime?   @map("completed_at")

  createdAt    DateTime          @default(now()) @map("created_at")
  updatedAt    DateTime          @updatedAt @map("updated_at")

  // Relations
  customer  Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  patient   Patient  @relation(fields: [patientId], references: [id], onDelete: Cascade)
  createdBy User     @relation("CreatedBy", fields: [createdById], references: [id], onDelete: SetNull)
  invoice   Invoice?

  @@index([customerId])
  @@index([patientId])
  @@index([dateTime])
  @@index([status])
  @@map("appointments")
}

enum AppointmentType {
  consultation      // Standard consultation
  follow_up         // Follow-up visit
  emergency         // Urgent/Emergency
  checkup           // Routine checkup
  administrative    // Admin only (no doctor)
}

enum AppointmentStatus {
  scheduled         // Initial state
  confirmed         // Patient confirmed
  in_waiting        // Patient arrived, waiting
  in_progress       // Consultation ongoing
  completed         // Consultation finished
  cancelled         // Cancelled by patient/office
  no_show           // Patient didn't show up
}

// ========================================
// BILLING MODULE (FACTURATION)
// ========================================

model Invoice {
  id             String        @id @default(uuid())
  customerId     String        @map("customer_id")
  patientId      String        @map("patient_id")
  appointmentId  String?       @unique @map("appointment_id")
  createdById    String        @map("created_by_id")

  // Invoice Details
  invoiceNumber  String        @map("invoice_number") // FAC-2026-001
  invoiceDate    DateTime      @default(now()) @map("invoice_date")

  // Amounts
  amount         Decimal       @db.Decimal(10, 2)
  mutuelleAmount Decimal?      @map("mutuelle_amount") @db.Decimal(10, 2)
  patientAmount  Decimal       @map("patient_amount") @db.Decimal(10, 2)

  // Payment
  paymentStatus  PaymentStatus @default(pending) @map("payment_status")
  paymentMethod  PaymentMethod? @map("payment_method")
  paymentDate    DateTime?     @map("payment_date")

  // Description
  description    String?
  notes          String?       @db.Text

  createdAt      DateTime      @default(now()) @map("created_at")
  updatedAt      DateTime      @updatedAt @map("updated_at")

  // Relations
  customer    Customer     @relation(fields: [customerId], references: [id], onDelete: Cascade)
  patient     Patient      @relation(fields: [patientId], references: [id], onDelete: Cascade)
  appointment Appointment? @relation(fields: [appointmentId], references: [id], onDelete: SetNull)
  createdBy   User         @relation("InvoiceCreatedBy", fields: [createdById], references: [id], onDelete: SetNull)

  @@unique([customerId, invoiceNumber])
  @@index([customerId])
  @@index([patientId])
  @@index([paymentStatus])
  @@map("invoices")
}

enum PaymentStatus {
  pending
  paid
  partial
  cancelled
  refunded
}

enum PaymentMethod {
  cash
  card
  check
  transfer
  mutuelle
}
```

### 3.2 Key Constraints

| Field | Scope | Constraint |
|-------|-------|------------|
| `User.email` | Global | Unique across all tenants |
| `Patient.socialSecurityNumber` | Per Customer | `@@unique([customerId, socialSecurityNumber])` |
| `Invoice.invoiceNumber` | Per Customer | `@@unique([customerId, invoiceNumber])` |
| `Invoice.appointmentId` | Global | One invoice per appointment |

---

## 4. Error Codes System

### 4.1 Backend Error Codes

**File**: `apps/backend/src/common/constants/error-codes.ts`

```typescript
// ========================================
// ERROR CODE RANGES
// ========================================
// 1000-1999: Authentication errors
// 2000-2999: User/Customer errors (existing)
// 3000-3999: Patient errors
// 4000-4999: Appointment errors
// 5000-5999: Billing errors
// 9000-9999: Validation/Access errors

// Patient Error Codes
export const PATIENT_ERROR_CODES = {
  PATIENT_NOT_FOUND: 3001,
  DUPLICATE_SOCIAL_SECURITY: 3002,
  INVALID_PATIENT_STATUS: 3003,
  PATIENT_HAS_PENDING_APPOINTMENTS: 3004,
  PATIENT_HAS_UNPAID_INVOICES: 3005,
};

// Appointment Error Codes
export const APPOINTMENT_ERROR_CODES = {
  APPOINTMENT_NOT_FOUND: 4001,
  INVALID_APPOINTMENT_STATUS: 4002,
  APPOINTMENT_SLOT_TAKEN: 4003,
  APPOINTMENT_IN_PAST: 4004,
  APPOINTMENT_ALREADY_COMPLETED: 4005,
  APPOINTMENT_ALREADY_CANCELLED: 4006,
  CANNOT_CANCEL_COMPLETED: 4007,
  APPOINTMENT_HAS_INVOICE: 4008,
};

// Billing Error Codes
export const BILLING_ERROR_CODES = {
  INVOICE_NOT_FOUND: 5001,
  DUPLICATE_INVOICE_NUMBER: 5002,
  INVALID_PAYMENT_STATUS: 5003,
  INVOICE_ALREADY_PAID: 5004,
  INVOICE_ALREADY_CANCELLED: 5005,
  CANNOT_DELETE_PAID_INVOICE: 5006,
  INVALID_AMOUNT: 5007,
};
```

### 4.2 Frontend Error Codes Mapping

**File**: `apps/web/src/common/constants/error-codes.ts`

```typescript
// ========================================
// ERROR CODES MAP - French Localization
// ========================================

export const ERROR_CODES_MAP: Record<number, string> = {
  // Patient errors (3000-3999)
  3001: 'Patient introuvable',
  3002: 'Un patient avec ce numéro de sécurité sociale existe déjà',
  3003: 'Statut du patient invalide',
  3004: 'Ce patient a des rendez-vous en attente',
  3005: 'Ce patient a des factures impayées',

  // Appointment errors (4000-4999)
  4001: 'Rendez-vous introuvable',
  4002: 'Statut du rendez-vous invalide',
  4003: 'Ce créneau est déjà réservé',
  4004: 'Impossible de créer un rendez-vous dans le passé',
  4005: 'Ce rendez-vous est déjà terminé',
  4006: 'Ce rendez-vous est déjà annulé',
  4007: 'Impossible d\'annuler un rendez-vous terminé',
  4008: 'Ce rendez-vous a déjà une facture associée',

  // Billing errors (5000-5999)
  5001: 'Facture introuvable',
  5002: 'Ce numéro de facture existe déjà',
  5003: 'Statut de paiement invalide',
  5004: 'Cette facture est déjà payée',
  5005: 'Cette facture est déjà annulée',
  5006: 'Impossible de supprimer une facture payée',
  5007: 'Montant invalide',
};

export const getErrorMessage = (code: number): string => {
  return ERROR_CODES_MAP[code] || 'Une erreur inattendue s\'est produite';
};
```

---

## 5. Backend Implementation

### 5.1 Module Structure

```
apps/backend/src/modules/
├── patients/
│   ├── dto/
│   │   ├── patients.dto.ts
│   │   └── index.ts
│   ├── patients.controller.ts
│   ├── patients.service.ts
│   └── patients.module.ts
├── appointments/
│   ├── dto/
│   │   ├── appointments.dto.ts
│   │   └── index.ts
│   ├── appointments.controller.ts
│   ├── appointments.service.ts
│   └── appointments.module.ts
└── billing/
    ├── dto/
    │   ├── billing.dto.ts
    │   └── index.ts
    ├── billing.controller.ts
    ├── billing.service.ts
    └── billing.module.ts
```

### 5.2 Enums

**File**: `apps/backend/src/common/enums/enums.ts`

```typescript
// Add to existing enums file

// Medical Specialty
export enum MedicalSpecialty {
  Generalist = 'generalist',
  Psychiatrist = 'psychiatrist',
  Dermatologist = 'dermatologist',
  Pediatrician = 'pediatrician',
  Cardiologist = 'cardiologist',
  Gynecologist = 'gynecologist',
  Ophthalmologist = 'ophthalmologist',
  Dentist = 'dentist',
  Other = 'other',
}

// Gender
export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

// Blood Type
export enum BloodType {
  APositive = 'A_positive',
  ANegative = 'A_negative',
  BPositive = 'B_positive',
  BNegative = 'B_negative',
  ABPositive = 'AB_positive',
  ABNegative = 'AB_negative',
  OPositive = 'O_positive',
  ONegative = 'O_negative',
}

// Patient Status
export enum PatientStatus {
  Active = 'active',
  Inactive = 'inactive',
  Deceased = 'deceased',
}

// Appointment Type
export enum AppointmentType {
  Consultation = 'consultation',
  FollowUp = 'follow_up',
  Emergency = 'emergency',
  Checkup = 'checkup',
  Administrative = 'administrative',
}

// Appointment Status
export enum AppointmentStatus {
  Scheduled = 'scheduled',
  Confirmed = 'confirmed',
  InWaiting = 'in_waiting',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
  NoShow = 'no_show',
}

// Payment Status
export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Partial = 'partial',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

// Payment Method
export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  Check = 'check',
  Transfer = 'transfer',
  Mutuelle = 'mutuelle',
}
```

### 5.3 Patient Module

#### DTOs

**File**: `apps/backend/src/modules/patients/dto/patients.dto.ts`

```typescript
import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsDateString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Gender, BloodType, PatientStatus } from '../../../common/enums';

/**
 * Create Patient DTO
 * Used by both Admin and Secretary
 * Medical fields only filled by Admin
 */
export class CreatePatientDto {
  // Personal Information (All users)
  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsDateString()
  birthDate: string;

  @IsEnum(Gender)
  gender: Gender;

  @IsString()
  phone: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  postalCode?: string;

  // Administrative (All users)
  @IsString()
  @IsOptional()
  socialSecurityNumber?: string;

  @IsString()
  @IsOptional()
  mutuelle?: string;

  @IsString()
  @IsOptional()
  mutuelleMemberNumber?: string;

  // Medical (Admin only - validated in service)
  @IsEnum(BloodType)
  @IsOptional()
  bloodType?: BloodType;

  @IsString()
  @IsOptional()
  allergies?: string;

  @IsString()
  @IsOptional()
  antecedents?: string;

  @IsString()
  @IsOptional()
  currentMedications?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Update Patient DTO
 */
export class UpdatePatientDto {
  @IsString()
  @MinLength(2)
  @IsOptional()
  firstName?: string;

  @IsString()
  @MinLength(2)
  @IsOptional()
  lastName?: string;

  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsOptional()
  socialSecurityNumber?: string;

  @IsString()
  @IsOptional()
  mutuelle?: string;

  @IsString()
  @IsOptional()
  mutuelleMemberNumber?: string;

  @IsEnum(BloodType)
  @IsOptional()
  bloodType?: BloodType;

  @IsString()
  @IsOptional()
  allergies?: string;

  @IsString()
  @IsOptional()
  antecedents?: string;

  @IsString()
  @IsOptional()
  currentMedications?: string;

  @IsEnum(PatientStatus)
  @IsOptional()
  status?: PatientStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Patient Response DTO - Full (Admin)
 * Includes medical data
 */
export class PatientResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: Date;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  mutuelleMemberNumber: string | null;
  bloodType: BloodType | null;
  allergies: string | null;
  antecedents: string | null;
  currentMedications: string | null;
  status: PatientStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Patient List DTO - Lightweight (Secretary)
 * Excludes medical data
 */
export class PatientListDto {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: Date;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  status: PatientStatus;
  createdAt: Date;
}

/**
 * Patient Search DTO
 */
export class SearchPatientDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsEnum(PatientStatus)
  @IsOptional()
  status?: PatientStatus;
}
```

#### Controller

**File**: `apps/backend/src/modules/patients/patients.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import {
  CreatePatientDto,
  UpdatePatientDto,
  PatientResponseDto,
  PatientListDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums';
import { OperationDto, PaginatedDto } from '../../common/dto/response.dto';

/**
 * Patients Controller
 * Routes: /api/patients
 * Access: Admin (Doctor) and Secretary
 * Multi-tenant: Filtered by customerId
 */
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.Admin, UserRole.Secretary)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  /**
   * GET /api/patients
   * List patients (Secretary: no medical data, Admin: full data)
   */
  @Get()
  async findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ): Promise<PaginatedDto<PatientListDto | PatientResponseDto>> {
    return this.patientsService.findAllPaginated(
      user.customerId!,
      user.role,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      { search, status },
    );
  }

  /**
   * GET /api/patients/:id
   * Get patient details (medical data based on role)
   */
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PatientResponseDto | PatientListDto> {
    return this.patientsService.findOne(id, user.customerId!, user.role);
  }

  /**
   * POST /api/patients
   * Create new patient
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreatePatientDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.patientsService.create(dto, user.customerId!, user.role);
    return { message: 'Patient créé avec succès' };
  }

  /**
   * PATCH /api/patients/:id
   * Update patient
   */
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePatientDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.patientsService.update(id, dto, user.customerId!, user.role);
    return { message: 'Patient mis à jour avec succès' };
  }

  /**
   * DELETE /api/patients/:id
   * Delete patient (soft delete via status change)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.patientsService.delete(id, user.customerId!);
    return { message: 'Patient supprimé avec succès' };
  }
}
```

#### Service

**File**: `apps/backend/src/modules/patients/patients.service.ts`

```typescript
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreatePatientDto,
  UpdatePatientDto,
  PatientResponseDto,
  PatientListDto,
} from './dto';
import { UserRole, PatientStatus } from '../../common/enums';
import { PATIENT_ERROR_CODES, ACCESS_ERROR_CODES } from '../../common/constants/error-codes';
import { PaginatedDto } from '../../common/dto/response.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Calculate age from birth date
   */
  private calculateAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  /**
   * Transform to full response DTO (Admin)
   */
  private toPatientResponseDto(patient: any): PatientResponseDto {
    return {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      fullName: `${patient.firstName} ${patient.lastName}`,
      birthDate: patient.birthDate,
      age: this.calculateAge(patient.birthDate),
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      address: patient.address,
      city: patient.city,
      postalCode: patient.postalCode,
      socialSecurityNumber: patient.socialSecurityNumber,
      mutuelle: patient.mutuelle,
      mutuelleMemberNumber: patient.mutuelleMemberNumber,
      bloodType: patient.bloodType,
      allergies: patient.allergies,
      antecedents: patient.antecedents,
      currentMedications: patient.currentMedications,
      status: patient.status,
      notes: patient.notes,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    };
  }

  /**
   * Transform to list DTO (Secretary - no medical data)
   */
  private toPatientListDto(patient: any): PatientListDto {
    return {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      fullName: `${patient.firstName} ${patient.lastName}`,
      birthDate: patient.birthDate,
      age: this.calculateAge(patient.birthDate),
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      socialSecurityNumber: patient.socialSecurityNumber,
      mutuelle: patient.mutuelle,
      status: patient.status,
      createdAt: patient.createdAt,
    };
  }

  /**
   * Get paginated patients
   */
  async findAllPaginated(
    customerId: string,
    userRole: string,
    page: number = 1,
    limit: number = 10,
    filters?: { search?: string; status?: string },
  ): Promise<PaginatedDto<PatientListDto | PatientResponseDto>> {
    const skip = (page - 1) * limit;

    const where: any = { customerId };

    if (filters?.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { phone: { contains: filters.search } },
        { socialSecurityNumber: { contains: filters.search } },
      ];
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { lastName: 'asc' },
      }),
      this.prisma.patient.count({ where }),
    ]);

    // Return full data for Admin, limited for Secretary
    const items = patients.map((p) =>
      userRole === UserRole.Admin
        ? this.toPatientResponseDto(p)
        : this.toPatientListDto(p),
    );

    return {
      items,
      pagination: { total, page, limit },
    };
  }

  /**
   * Get patient by ID
   */
  async findOne(
    id: string,
    customerId: string,
    userRole: string,
  ): Promise<PatientResponseDto | PatientListDto> {
    const patient = await this.prisma.patient.findUnique({ where: { id } });

    if (!patient) {
      const error = new NotFoundException('Patient not found');
      (error as any).errorCode = PATIENT_ERROR_CODES.PATIENT_NOT_FOUND;
      throw error;
    }

    if (patient.customerId !== customerId) {
      const error = new ForbiddenException('Access denied');
      (error as any).errorCode = ACCESS_ERROR_CODES.ACCESS_DENIED;
      throw error;
    }

    return userRole === UserRole.Admin
      ? this.toPatientResponseDto(patient)
      : this.toPatientListDto(patient);
  }

  /**
   * Create patient
   */
  async create(
    dto: CreatePatientDto,
    customerId: string,
    userRole: string,
  ): Promise<void> {
    // Check duplicate social security number
    if (dto.socialSecurityNumber) {
      const existing = await this.prisma.patient.findFirst({
        where: {
          customerId,
          socialSecurityNumber: dto.socialSecurityNumber,
        },
      });
      if (existing) {
        const error = new ConflictException('Duplicate social security number');
        (error as any).errorCode = PATIENT_ERROR_CODES.DUPLICATE_SOCIAL_SECURITY;
        throw error;
      }
    }

    // Secretary cannot set medical data
    const data: any = {
      customerId,
      firstName: dto.firstName,
      lastName: dto.lastName,
      birthDate: new Date(dto.birthDate),
      gender: dto.gender,
      phone: dto.phone,
      email: dto.email,
      address: dto.address,
      city: dto.city,
      postalCode: dto.postalCode,
      socialSecurityNumber: dto.socialSecurityNumber,
      mutuelle: dto.mutuelle,
      mutuelleMemberNumber: dto.mutuelleMemberNumber,
      notes: dto.notes,
    };

    // Only Admin can set medical data
    if (userRole === UserRole.Admin) {
      data.bloodType = dto.bloodType;
      data.allergies = dto.allergies;
      data.antecedents = dto.antecedents;
      data.currentMedications = dto.currentMedications;
    }

    await this.prisma.patient.create({ data });
  }

  /**
   * Update patient
   */
  async update(
    id: string,
    dto: UpdatePatientDto,
    customerId: string,
    userRole: string,
  ): Promise<void> {
    const patient = await this.prisma.patient.findUnique({ where: { id } });

    if (!patient) {
      const error = new NotFoundException('Patient not found');
      (error as any).errorCode = PATIENT_ERROR_CODES.PATIENT_NOT_FOUND;
      throw error;
    }

    if (patient.customerId !== customerId) {
      const error = new ForbiddenException('Access denied');
      (error as any).errorCode = ACCESS_ERROR_CODES.ACCESS_DENIED;
      throw error;
    }

    // Build update data based on role
    const updateData: any = {};

    // Common fields (all users)
    if (dto.firstName !== undefined) updateData.firstName = dto.firstName;
    if (dto.lastName !== undefined) updateData.lastName = dto.lastName;
    if (dto.birthDate !== undefined) updateData.birthDate = new Date(dto.birthDate);
    if (dto.gender !== undefined) updateData.gender = dto.gender;
    if (dto.phone !== undefined) updateData.phone = dto.phone;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.address !== undefined) updateData.address = dto.address;
    if (dto.city !== undefined) updateData.city = dto.city;
    if (dto.postalCode !== undefined) updateData.postalCode = dto.postalCode;
    if (dto.socialSecurityNumber !== undefined) updateData.socialSecurityNumber = dto.socialSecurityNumber;
    if (dto.mutuelle !== undefined) updateData.mutuelle = dto.mutuelle;
    if (dto.mutuelleMemberNumber !== undefined) updateData.mutuelleMemberNumber = dto.mutuelleMemberNumber;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.status !== undefined) updateData.status = dto.status;

    // Medical fields (Admin only)
    if (userRole === UserRole.Admin) {
      if (dto.bloodType !== undefined) updateData.bloodType = dto.bloodType;
      if (dto.allergies !== undefined) updateData.allergies = dto.allergies;
      if (dto.antecedents !== undefined) updateData.antecedents = dto.antecedents;
      if (dto.currentMedications !== undefined) updateData.currentMedications = dto.currentMedications;
    }

    await this.prisma.patient.update({ where: { id }, data: updateData });
  }

  /**
   * Delete patient (check constraints)
   */
  async delete(id: string, customerId: string): Promise<void> {
    const patient = await this.prisma.patient.findUnique({ where: { id } });

    if (!patient) {
      const error = new NotFoundException('Patient not found');
      (error as any).errorCode = PATIENT_ERROR_CODES.PATIENT_NOT_FOUND;
      throw error;
    }

    if (patient.customerId !== customerId) {
      const error = new ForbiddenException('Access denied');
      (error as any).errorCode = ACCESS_ERROR_CODES.ACCESS_DENIED;
      throw error;
    }

    // Check pending appointments
    const pendingAppointments = await this.prisma.appointment.count({
      where: {
        patientId: id,
        status: { in: ['scheduled', 'confirmed', 'in_waiting', 'in_progress'] },
      },
    });

    if (pendingAppointments > 0) {
      const error = new BadRequestException('Patient has pending appointments');
      (error as any).errorCode = PATIENT_ERROR_CODES.PATIENT_HAS_PENDING_APPOINTMENTS;
      throw error;
    }

    // Check unpaid invoices
    const unpaidInvoices = await this.prisma.invoice.count({
      where: {
        patientId: id,
        paymentStatus: 'pending',
      },
    });

    if (unpaidInvoices > 0) {
      const error = new BadRequestException('Patient has unpaid invoices');
      (error as any).errorCode = PATIENT_ERROR_CODES.PATIENT_HAS_UNPAID_INVOICES;
      throw error;
    }

    await this.prisma.patient.delete({ where: { id } });
  }
}
```

### 5.4 Appointments Module

#### DTOs

**File**: `apps/backend/src/modules/appointments/dto/appointments.dto.ts`

```typescript
import {
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { AppointmentType, AppointmentStatus } from '../../../common/enums';

/**
 * Create Appointment DTO
 */
export class CreateAppointmentDto {
  @IsString()
  patientId: string;

  @IsDateString()
  dateTime: string;

  @IsInt()
  @Min(15)
  @Max(120)
  @IsOptional()
  duration?: number; // Default 30 minutes

  @IsEnum(AppointmentType)
  type: AppointmentType;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Update Appointment DTO (Secretary)
 */
export class UpdateAppointmentDto {
  @IsDateString()
  @IsOptional()
  dateTime?: string;

  @IsInt()
  @Min(15)
  @Max(120)
  @IsOptional()
  duration?: number;

  @IsEnum(AppointmentType)
  @IsOptional()
  type?: AppointmentType;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(AppointmentStatus)
  @IsOptional()
  status?: AppointmentStatus;
}

/**
 * Complete Appointment DTO (Admin/Doctor only)
 */
export class CompleteAppointmentDto {
  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  prescription?: string;

  @IsString()
  @IsOptional()
  consultationNotes?: string;
}

/**
 * Appointment Response DTO
 */
export class AppointmentResponseDto {
  id: string;
  dateTime: Date;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  diagnosis: string | null;
  prescription: string | null;
  consultationNotes: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  patient: {
    id: string;
    fullName: string;
    phone: string;
  };
  createdBy: {
    id: string;
    fullName: string;
  };
  hasInvoice: boolean;
}

/**
 * Appointment List DTO (Calendar/List view)
 */
export class AppointmentListDto {
  id: string;
  dateTime: Date;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  patient: {
    id: string;
    fullName: string;
    phone: string;
  };
}

/**
 * Daily Schedule DTO
 */
export class DailyScheduleDto {
  date: string;
  appointments: AppointmentListDto[];
  totalCount: number;
  completedCount: number;
  cancelledCount: number;
}
```

#### Controller

**File**: `apps/backend/src/modules/appointments/appointments.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  CompleteAppointmentDto,
  AppointmentResponseDto,
  AppointmentListDto,
  DailyScheduleDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums';
import { OperationDto, PaginatedDto } from '../../common/dto/response.dto';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  /**
   * GET /api/appointments/today
   * Get today's schedule
   */
  @Get('today')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async getToday(@CurrentUser() user: CurrentUserData): Promise<DailyScheduleDto> {
    return this.appointmentsService.getTodaySchedule(user.customerId!);
  }

  /**
   * GET /api/appointments/schedule
   * Get schedule for specific date range
   */
  @Get('schedule')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async getSchedule(
    @CurrentUser() user: CurrentUserData,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ): Promise<AppointmentListDto[]> {
    return this.appointmentsService.getSchedule(
      user.customerId!,
      new Date(startDate),
      new Date(endDate),
    );
  }

  /**
   * GET /api/appointments
   * List appointments with pagination
   */
  @Get()
  @Roles(UserRole.Admin, UserRole.Secretary)
  async findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
    @Query('patientId') patientId?: string,
    @Query('date') date?: string,
  ): Promise<PaginatedDto<AppointmentListDto>> {
    return this.appointmentsService.findAllPaginated(
      user.customerId!,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      { status, patientId, date },
    );
  }

  /**
   * GET /api/appointments/:id
   * Get appointment details
   */
  @Get(':id')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.findOne(id, user.customerId!);
  }

  /**
   * POST /api/appointments
   * Create appointment (Secretary primary, Admin can too)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.Admin, UserRole.Secretary)
  async create(
    @Body() dto: CreateAppointmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.create(dto, user.customerId!, user.userId);
    return { message: 'Rendez-vous créé avec succès' };
  }

  /**
   * PATCH /api/appointments/:id
   * Update appointment (reschedule, change status)
   */
  @Patch(':id')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.update(id, dto, user.customerId!);
    return { message: 'Rendez-vous mis à jour avec succès' };
  }

  /**
   * PATCH /api/appointments/:id/confirm
   * Confirm appointment
   */
  @Patch(':id/confirm')
  @Roles(UserRole.Secretary)
  async confirm(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.updateStatus(id, user.customerId!, 'confirmed');
    return { message: 'Rendez-vous confirmé' };
  }

  /**
   * PATCH /api/appointments/:id/check-in
   * Mark patient as arrived (in waiting)
   */
  @Patch(':id/check-in')
  @Roles(UserRole.Secretary)
  async checkIn(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.updateStatus(id, user.customerId!, 'in_waiting');
    return { message: 'Patient enregistré en salle d\'attente' };
  }

  /**
   * PATCH /api/appointments/:id/start
   * Start consultation (Doctor only)
   */
  @Patch(':id/start')
  @Roles(UserRole.Admin)
  async start(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.updateStatus(id, user.customerId!, 'in_progress');
    return { message: 'Consultation démarrée' };
  }

  /**
   * PATCH /api/appointments/:id/complete
   * Complete consultation with medical notes (Doctor only)
   */
  @Patch(':id/complete')
  @Roles(UserRole.Admin)
  async complete(
    @Param('id') id: string,
    @Body() dto: CompleteAppointmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.complete(id, dto, user.customerId!);
    return { message: 'Consultation terminée' };
  }

  /**
   * PATCH /api/appointments/:id/cancel
   * Cancel appointment
   */
  @Patch(':id/cancel')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async cancel(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.cancel(id, user.customerId!);
    return { message: 'Rendez-vous annulé' };
  }

  /**
   * PATCH /api/appointments/:id/no-show
   * Mark as no-show
   */
  @Patch(':id/no-show')
  @Roles(UserRole.Secretary)
  async noShow(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.updateStatus(id, user.customerId!, 'no_show');
    return { message: 'Marqué comme absence' };
  }

  /**
   * DELETE /api/appointments/:id
   * Delete appointment (only scheduled/cancelled without invoice)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Secretary)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.appointmentsService.delete(id, user.customerId!);
    return { message: 'Rendez-vous supprimé' };
  }
}
```

### 5.5 Billing Module

#### DTOs

**File**: `apps/backend/src/modules/billing/dto/billing.dto.ts`

```typescript
import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  IsDateString,
} from 'class-validator';
import { PaymentStatus, PaymentMethod } from '../../../common/enums';

/**
 * Create Invoice DTO
 */
export class CreateInvoiceDto {
  @IsString()
  patientId: string;

  @IsString()
  @IsOptional()
  appointmentId?: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  mutuelleAmount?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Update Invoice DTO
 */
export class UpdateInvoiceDto {
  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  mutuelleAmount?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Record Payment DTO
 */
export class RecordPaymentDto {
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsNumber()
  @Min(0)
  @IsOptional()
  amountPaid?: number; // For partial payments

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * Invoice Response DTO
 */
export class InvoiceResponseDto {
  id: string;
  invoiceNumber: string;
  invoiceDate: Date;
  amount: number;
  mutuelleAmount: number | null;
  patientAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paymentDate: Date | null;
  description: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  patient: {
    id: string;
    fullName: string;
    mutuelle: string | null;
  };
  appointment: {
    id: string;
    dateTime: Date;
    type: string;
  } | null;
  createdBy: {
    id: string;
    fullName: string;
  };
}

/**
 * Invoice List DTO
 */
export class InvoiceListDto {
  id: string;
  invoiceNumber: string;
  invoiceDate: Date;
  amount: number;
  patientAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  patient: {
    id: string;
    fullName: string;
  };
}

/**
 * Billing Stats DTO
 */
export class BillingStatsDto {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  invoicesByStatus: {
    pending: number;
    paid: number;
    partial: number;
    cancelled: number;
  };
}
```

#### Controller

**File**: `apps/backend/src/modules/billing/billing.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import {
  CreateInvoiceDto,
  UpdateInvoiceDto,
  RecordPaymentDto,
  InvoiceResponseDto,
  InvoiceListDto,
  BillingStatsDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums';
import { OperationDto, PaginatedDto } from '../../common/dto/response.dto';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  /**
   * GET /api/invoices/stats
   * Get billing statistics (both Admin and Secretary)
   */
  @Get('stats')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async getStats(
    @CurrentUser() user: CurrentUserData,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<BillingStatsDto> {
    return this.billingService.getStats(
      user.customerId!,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  /**
   * GET /api/invoices
   * List invoices with pagination
   */
  @Get()
  @Roles(UserRole.Admin, UserRole.Secretary)
  async findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
    @Query('patientId') patientId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<PaginatedDto<InvoiceListDto>> {
    return this.billingService.findAllPaginated(
      user.customerId!,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      { status, patientId, startDate, endDate },
    );
  }

  /**
   * GET /api/invoices/:id
   * Get invoice details
   */
  @Get(':id')
  @Roles(UserRole.Admin, UserRole.Secretary)
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<InvoiceResponseDto> {
    return this.billingService.findOne(id, user.customerId!);
  }

  /**
   * POST /api/invoices
   * Create invoice (Secretary only)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.Secretary)
  async create(
    @Body() dto: CreateInvoiceDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.billingService.create(dto, user.customerId!, user.userId);
    return { message: 'Facture créée avec succès' };
  }

  /**
   * PATCH /api/invoices/:id
   * Update invoice (before payment)
   */
  @Patch(':id')
  @Roles(UserRole.Secretary)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateInvoiceDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.billingService.update(id, dto, user.customerId!);
    return { message: 'Facture mise à jour' };
  }

  /**
   * PATCH /api/invoices/:id/pay
   * Record payment
   */
  @Patch(':id/pay')
  @Roles(UserRole.Secretary)
  async recordPayment(
    @Param('id') id: string,
    @Body() dto: RecordPaymentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.billingService.recordPayment(id, dto, user.customerId!);
    return { message: 'Paiement enregistré' };
  }

  /**
   * PATCH /api/invoices/:id/cancel
   * Cancel invoice
   */
  @Patch(':id/cancel')
  @Roles(UserRole.Secretary)
  async cancel(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.billingService.cancel(id, user.customerId!);
    return { message: 'Facture annulée' };
  }

  /**
   * DELETE /api/invoices/:id
   * Delete invoice (pending only)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Secretary)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OperationDto> {
    await this.billingService.delete(id, user.customerId!);
    return { message: 'Facture supprimée' };
  }
}
```

---

## 6. Frontend Implementation

### 6.1 Module Structure

```
apps/web/src/modules/
├── patients/
│   ├── api/
│   │   └── patients.api.ts
│   ├── hooks/
│   │   └── usePatients.ts
│   ├── services/
│   │   └── patients.service.ts
│   ├── transformers/
│   │   └── patients.transformer.ts
│   ├── types/
│   │   └── patient.types.ts
│   ├── schemas/
│   │   └── patient-validation.ts
│   ├── components/
│   │   ├── PatientForm.tsx
│   │   ├── PatientCard.tsx
│   │   ├── PatientFilters.tsx
│   │   └── PatientMedicalInfo.tsx
│   ├── pages/
│   │   ├── PatientsListPage.tsx
│   │   ├── PatientFormPage.tsx
│   │   └── PatientDetailsPage.tsx
│   └── index.ts
├── appointments/
│   ├── api/
│   │   └── appointments.api.ts
│   ├── hooks/
│   │   └── useAppointments.ts
│   ├── services/
│   │   └── appointments.service.ts
│   ├── types/
│   │   └── appointment.types.ts
│   ├── schemas/
│   │   └── appointment-validation.ts
│   ├── components/
│   │   ├── AppointmentForm.tsx
│   │   ├── AppointmentCard.tsx
│   │   ├── DailySchedule.tsx
│   │   ├── Calendar.tsx
│   │   └── ConsultationForm.tsx
│   ├── pages/
│   │   ├── AppointmentsListPage.tsx
│   │   ├── AppointmentFormPage.tsx
│   │   ├── AppointmentDetailsPage.tsx
│   │   └── DailySchedulePage.tsx
│   └── index.ts
└── billing/
    ├── api/
    │   └── billing.api.ts
    ├── hooks/
    │   └── useBilling.ts
    ├── services/
    │   └── billing.service.ts
    ├── types/
    │   └── billing.types.ts
    ├── schemas/
    │   └── billing-validation.ts
    ├── components/
    │   ├── InvoiceForm.tsx
    │   ├── InvoiceCard.tsx
    │   ├── PaymentForm.tsx
    │   └── BillingStats.tsx
    ├── pages/
    │   ├── InvoicesListPage.tsx
    │   ├── InvoiceFormPage.tsx
    │   └── InvoiceDetailsPage.tsx
    └── index.ts
```

### 6.2 Frontend Enums

**File**: `apps/web/src/common/constants/enums.ts`

```typescript
// Add to existing enums file

// Medical Specialty
export enum MedicalSpecialty {
  Generalist = 'generalist',
  Psychiatrist = 'psychiatrist',
  Dermatologist = 'dermatologist',
  Pediatrician = 'pediatrician',
  Cardiologist = 'cardiologist',
  Gynecologist = 'gynecologist',
  Ophthalmologist = 'ophthalmologist',
  Dentist = 'dentist',
  Other = 'other',
}

export const MEDICAL_SPECIALTY_LABELS: Record<MedicalSpecialty, string> = {
  [MedicalSpecialty.Generalist]: 'Médecin Généraliste',
  [MedicalSpecialty.Psychiatrist]: 'Psychiatre',
  [MedicalSpecialty.Dermatologist]: 'Dermatologue',
  [MedicalSpecialty.Pediatrician]: 'Pédiatre',
  [MedicalSpecialty.Cardiologist]: 'Cardiologue',
  [MedicalSpecialty.Gynecologist]: 'Gynécologue',
  [MedicalSpecialty.Ophthalmologist]: 'Ophtalmologue',
  [MedicalSpecialty.Dentist]: 'Dentiste',
  [MedicalSpecialty.Other]: 'Autre',
};

// Gender
export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

export const GENDER_LABELS: Record<Gender, string> = {
  [Gender.Male]: 'Homme',
  [Gender.Female]: 'Femme',
  [Gender.Other]: 'Autre',
};

// Blood Type
export enum BloodType {
  APositive = 'A_positive',
  ANegative = 'A_negative',
  BPositive = 'B_positive',
  BNegative = 'B_negative',
  ABPositive = 'AB_positive',
  ABNegative = 'AB_negative',
  OPositive = 'O_positive',
  ONegative = 'O_negative',
}

export const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  [BloodType.APositive]: 'A+',
  [BloodType.ANegative]: 'A-',
  [BloodType.BPositive]: 'B+',
  [BloodType.BNegative]: 'B-',
  [BloodType.ABPositive]: 'AB+',
  [BloodType.ABNegative]: 'AB-',
  [BloodType.OPositive]: 'O+',
  [BloodType.ONegative]: 'O-',
};

// Patient Status
export enum PatientStatus {
  Active = 'active',
  Inactive = 'inactive',
  Deceased = 'deceased',
}

export const PATIENT_STATUS_LABELS: Record<PatientStatus, string> = {
  [PatientStatus.Active]: 'Actif',
  [PatientStatus.Inactive]: 'Inactif',
  [PatientStatus.Deceased]: 'Décédé',
};

// Appointment Type
export enum AppointmentType {
  Consultation = 'consultation',
  FollowUp = 'follow_up',
  Emergency = 'emergency',
  Checkup = 'checkup',
  Administrative = 'administrative',
}

export const APPOINTMENT_TYPE_LABELS: Record<AppointmentType, string> = {
  [AppointmentType.Consultation]: 'Consultation',
  [AppointmentType.FollowUp]: 'Suivi',
  [AppointmentType.Emergency]: 'Urgence',
  [AppointmentType.Checkup]: 'Bilan',
  [AppointmentType.Administrative]: 'Administratif',
};

// Appointment Status
export enum AppointmentStatus {
  Scheduled = 'scheduled',
  Confirmed = 'confirmed',
  InWaiting = 'in_waiting',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
  NoShow = 'no_show',
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  [AppointmentStatus.Scheduled]: 'Programmé',
  [AppointmentStatus.Confirmed]: 'Confirmé',
  [AppointmentStatus.InWaiting]: 'En attente',
  [AppointmentStatus.InProgress]: 'En cours',
  [AppointmentStatus.Completed]: 'Terminé',
  [AppointmentStatus.Cancelled]: 'Annulé',
  [AppointmentStatus.NoShow]: 'Absent',
};

// Payment Status
export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Partial = 'partial',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.Pending]: 'En attente',
  [PaymentStatus.Paid]: 'Payé',
  [PaymentStatus.Partial]: 'Partiel',
  [PaymentStatus.Cancelled]: 'Annulé',
  [PaymentStatus.Refunded]: 'Remboursé',
};

// Payment Method
export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  Check = 'check',
  Transfer = 'transfer',
  Mutuelle = 'mutuelle',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.Cash]: 'Espèces',
  [PaymentMethod.Card]: 'Carte bancaire',
  [PaymentMethod.Check]: 'Chèque',
  [PaymentMethod.Transfer]: 'Virement',
  [PaymentMethod.Mutuelle]: 'Mutuelle',
};
```

### 6.3 Patient Module Frontend

#### API

**File**: `apps/web/src/modules/patients/api/patients.api.ts`

```typescript
/**
 * Patients API Client Layer
 * Mirrors backend /api/patients endpoints
 */

import { apiClient } from "@/lib/axios";
import { OperationDto, PaginatedDto } from "@/types/api.types";
import { Gender, BloodType, PatientStatus } from "@/common/constants/enums";

// ==================== DTOs ====================

export interface CreatePatientDto {
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  socialSecurityNumber?: string;
  mutuelle?: string;
  mutuelleMemberNumber?: string;
  // Medical (Admin only)
  bloodType?: BloodType;
  allergies?: string;
  antecedents?: string;
  currentMedications?: string;
  notes?: string;
}

export interface UpdatePatientDto {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  gender?: Gender;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  socialSecurityNumber?: string;
  mutuelle?: string;
  mutuelleMemberNumber?: string;
  bloodType?: BloodType;
  allergies?: string;
  antecedents?: string;
  currentMedications?: string;
  status?: PatientStatus;
  notes?: string;
}

export interface PatientDTO {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  mutuelleMemberNumber: string | null;
  bloodType: BloodType | null;
  allergies: string | null;
  antecedents: string | null;
  currentMedications: string | null;
  status: PatientStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PatientListDTO {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  status: PatientStatus;
  createdAt: string;
}

// ==================== API CLIENT ====================

export const patientsApi = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<PaginatedDto<PatientListDTO | PatientDTO>> {
    return apiClient.get("/patients", { params });
  },

  async getById(id: string): Promise<PatientDTO> {
    return apiClient.get(`/patients/${id}`);
  },

  async create(data: CreatePatientDto): Promise<OperationDto> {
    return apiClient.post("/patients", data);
  },

  async update(id: string, data: UpdatePatientDto): Promise<OperationDto> {
    return apiClient.patch(`/patients/${id}`, data);
  },

  async delete(id: string): Promise<OperationDto> {
    return apiClient.delete(`/patients/${id}`);
  },
};
```

#### Validation Schema

**File**: `apps/web/src/modules/patients/schemas/patient-validation.ts`

```typescript
import { z } from "zod";
import { Gender, BloodType, PatientStatus } from "@/common/constants/enums";

/**
 * Create Patient Schema
 */
export const createPatientSchema = z.object({
  // Personal Information
  firstName: z
    .string()
    .min(2, "Prénom requis (min 2 caractères)"),
  lastName: z
    .string()
    .min(2, "Nom requis (min 2 caractères)"),
  birthDate: z
    .string()
    .min(1, "Date de naissance requise"),
  gender: z.nativeEnum(Gender, {
    errorMap: () => ({ message: "Genre requis" }),
  }),
  phone: z
    .string()
    .min(1, "Téléphone requis")
    .regex(/^\+?[0-9]{8,15}$/, "Format téléphone invalide"),
  email: z
    .string()
    .email("Format email invalide")
    .optional()
    .or(z.literal("")),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z
    .string()
    .max(10, "Code postal trop long")
    .optional(),

  // Administrative
  socialSecurityNumber: z
    .string()
    .optional(),
  mutuelle: z.string().optional(),
  mutuelleMemberNumber: z.string().optional(),

  // Medical (optional - Admin only)
  bloodType: z.nativeEnum(BloodType).optional(),
  allergies: z.string().optional(),
  antecedents: z.string().optional(),
  currentMedications: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * Update Patient Schema
 */
export const updatePatientSchema = z.object({
  firstName: z.string().min(2, "Prénom min 2 caractères").optional(),
  lastName: z.string().min(2, "Nom min 2 caractères").optional(),
  birthDate: z.string().optional(),
  gender: z.nativeEnum(Gender).optional(),
  phone: z.string().regex(/^\+?[0-9]{8,15}$/, "Format téléphone invalide").optional(),
  email: z.string().email("Format email invalide").optional().or(z.literal("")),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().max(10).optional(),
  socialSecurityNumber: z.string().optional(),
  mutuelle: z.string().optional(),
  mutuelleMemberNumber: z.string().optional(),
  bloodType: z.nativeEnum(BloodType).optional(),
  allergies: z.string().optional(),
  antecedents: z.string().optional(),
  currentMedications: z.string().optional(),
  status: z.nativeEnum(PatientStatus).optional(),
  notes: z.string().optional(),
});

export type CreatePatientFormData = z.infer<typeof createPatientSchema>;
export type UpdatePatientFormData = z.infer<typeof updatePatientSchema>;
```

#### Hooks

**File**: `apps/web/src/modules/patients/hooks/usePatients.ts`

```typescript
import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { patientsService } from "../services/patients.service";
import type { PatientFilters } from "../types/patient.types";
import type { CreatePatientDto, UpdatePatientDto } from "../api/patients.api";
import { handleApiError, handleApiSuccess } from "@/common/utils/error-handler";
import { PAGINATION_CONFIG } from "@/common/constants/pagination";

// ==================== QUERIES ====================

export function usePatients(initialFilters?: PatientFilters) {
  const [page, setPage] = useState(PAGINATION_CONFIG.DEFAULT_PAGE);
  const [filters, setFilters] = useState<PatientFilters | undefined>(initialFilters);
  const limit = PAGINATION_CONFIG.DEFAULT_LIMIT;

  const { data, isLoading, error } = useQuery({
    queryKey: ["patients", page, limit, filters],
    queryFn: () => patientsService.getPatients(page, limit, filters),
  });

  const patients = data?.patients || [];
  const total = data?.total || 0;

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const updateFilters = useCallback((newFilters: PatientFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  return {
    patients,
    total,
    page,
    limit,
    isLoading,
    error: error?.message || null,
    goToPage,
    updateFilters,
  };
}

export function usePatient(id: string) {
  const { data: patient = null, isLoading, error } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => patientsService.getPatientById(id),
    enabled: !!id,
  });

  return { patient, isLoading, error: error?.message || null };
}

// ==================== MUTATIONS ====================

export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePatientDto) => patientsService.createPatient(data),
    onSuccess: () => {
      handleApiSuccess("Patient créé avec succès");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la création du patient");
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePatientDto }) =>
      patientsService.updatePatient(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess("Patient mis à jour avec succès");
      queryClient.invalidateQueries({ queryKey: ["patient", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la mise à jour du patient");
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsService.deletePatient(id),
    onSuccess: () => {
      handleApiSuccess("Patient supprimé avec succès");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la suppression du patient");
    },
  });
}
```

### 6.4 Appointments Module Frontend

#### Hooks

**File**: `apps/web/src/modules/appointments/hooks/useAppointments.ts`

```typescript
import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsService } from "../services/appointments.service";
import type { AppointmentFilters } from "../types/appointment.types";
import type {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  CompleteAppointmentDto,
} from "../api/appointments.api";
import { handleApiError, handleApiSuccess } from "@/common/utils/error-handler";
import { PAGINATION_CONFIG } from "@/common/constants/pagination";

// ==================== QUERIES ====================

export function useTodaySchedule() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["appointments", "today"],
    queryFn: () => appointmentsService.getTodaySchedule(),
  });

  return {
    schedule: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useAppointments(initialFilters?: AppointmentFilters) {
  const [page, setPage] = useState(PAGINATION_CONFIG.DEFAULT_PAGE);
  const [filters, setFilters] = useState<AppointmentFilters | undefined>(initialFilters);
  const limit = PAGINATION_CONFIG.DEFAULT_LIMIT;

  const { data, isLoading, error } = useQuery({
    queryKey: ["appointments", page, limit, filters],
    queryFn: () => appointmentsService.getAppointments(page, limit, filters),
  });

  const appointments = data?.appointments || [];
  const total = data?.total || 0;

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const updateFilters = useCallback((newFilters: AppointmentFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  return {
    appointments,
    total,
    page,
    limit,
    isLoading,
    error: error?.message || null,
    goToPage,
    updateFilters,
  };
}

export function useAppointment(id: string) {
  const { data: appointment = null, isLoading, error } = useQuery({
    queryKey: ["appointment", id],
    queryFn: () => appointmentsService.getAppointmentById(id),
    enabled: !!id,
  });

  return { appointment, isLoading, error: error?.message || null };
}

// ==================== MUTATIONS ====================

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppointmentDto) =>
      appointmentsService.createAppointment(data),
    onSuccess: () => {
      handleApiSuccess("Rendez-vous créé avec succès");
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la création du rendez-vous");
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppointmentDto }) =>
      appointmentsService.updateAppointment(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess("Rendez-vous mis à jour");
      queryClient.invalidateQueries({ queryKey: ["appointment", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la mise à jour");
    },
  });
}

export function useConfirmAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.confirmAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess("Rendez-vous confirmé");
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la confirmation");
    },
  });
}

export function useCheckInAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.checkInAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess("Patient enregistré");
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de l'enregistrement");
    },
  });
}

export function useStartAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.startAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess("Consultation démarrée");
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec du démarrage");
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteAppointmentDto }) =>
      appointmentsService.completeAppointment(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess("Consultation terminée");
      queryClient.invalidateQueries({ queryKey: ["appointment", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de la complétion");
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.cancelAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess("Rendez-vous annulé");
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec de l'annulation");
    },
  });
}

export function useMarkNoShow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.markNoShow(id),
    onSuccess: (_, id) => {
      handleApiSuccess("Marqué comme absent");
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error) => {
      handleApiError(error, "Échec du marquage");
    },
  });
}
```

---

## 7. Module Specifications

### 7.1 Patient Module

#### Features by Role

| Feature | Admin (Doctor) | Secretary |
|---------|----------------|-----------|
| View patient list | Full data | No medical data |
| View patient details | Full data | No medical data |
| Create patient | With medical data | Basic info only |
| Update patient | Full update | No medical fields |
| Delete patient | Yes | Yes |
| View medical history | Yes | No |

#### Data Flow

```
Secretary creates patient (basic info)
  ↓
Doctor adds medical information (allergies, antecedents)
  ↓
Secretary schedules appointment
  ↓
Doctor completes consultation (updates medical record)
```

### 7.2 Appointments Module

#### Status Flow

```
        ┌──────────────────────────────────────────────────┐
        │                                                  │
scheduled → confirmed → in_waiting → in_progress → completed
    │           │            │             │
    │           │            │             └──→ (create invoice)
    │           │            │
    └───────────┴────────────┴──→ cancelled
                             │
                             └──→ no_show
```

#### Actions by Role

| Action | Admin (Doctor) | Secretary |
|--------|----------------|-----------|
| Create appointment | Yes | Yes (primary) |
| Confirm appointment | No | Yes |
| Check-in patient | No | Yes |
| Start consultation | Yes | No |
| Complete consultation | Yes | No |
| Cancel appointment | Yes | Yes |
| Mark no-show | No | Yes |

### 7.3 Billing Module

#### Payment Flow

```
Appointment completed
  ↓
Secretary creates invoice
  ↓
Invoice status: pending
  ↓
Secretary records payment (cash/card/check/transfer/mutuelle)
  ↓
Invoice status: paid
```

#### Invoice Number Format

```
FAC-{YEAR}-{SEQUENCE}
Example: FAC-2026-001, FAC-2026-002
```

#### Actions by Role

| Action | Admin (Doctor) | Secretary |
|--------|----------------|-----------|
| View invoices | Yes | Yes |
| View stats | Yes | Yes |
| Create invoice | No | Yes |
| Update invoice | No | Yes (before payment) |
| Record payment | No | Yes |
| Cancel invoice | No | Yes |
| Delete invoice | No | Yes (pending only) |

---

## 8. API Endpoints Reference

### 8.1 Patient Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/patients` | Admin, Secretary | List patients (paginated) |
| GET | `/api/patients/:id` | Admin, Secretary | Get patient details |
| POST | `/api/patients` | Admin, Secretary | Create patient |
| PATCH | `/api/patients/:id` | Admin, Secretary | Update patient |
| DELETE | `/api/patients/:id` | Admin, Secretary | Delete patient |

### 8.2 Appointment Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/appointments` | Admin, Secretary | List appointments |
| GET | `/api/appointments/today` | Admin, Secretary | Get today's schedule |
| GET | `/api/appointments/schedule` | Admin, Secretary | Get date range schedule |
| GET | `/api/appointments/:id` | Admin, Secretary | Get appointment details |
| POST | `/api/appointments` | Admin, Secretary | Create appointment |
| PATCH | `/api/appointments/:id` | Admin, Secretary | Update appointment |
| PATCH | `/api/appointments/:id/confirm` | Secretary | Confirm appointment |
| PATCH | `/api/appointments/:id/check-in` | Secretary | Mark patient arrived |
| PATCH | `/api/appointments/:id/start` | Admin | Start consultation |
| PATCH | `/api/appointments/:id/complete` | Admin | Complete with notes |
| PATCH | `/api/appointments/:id/cancel` | Admin, Secretary | Cancel appointment |
| PATCH | `/api/appointments/:id/no-show` | Secretary | Mark as no-show |
| DELETE | `/api/appointments/:id` | Secretary | Delete appointment |

### 8.3 Billing Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/invoices` | Admin, Secretary | List invoices |
| GET | `/api/invoices/stats` | Admin, Secretary | Get billing statistics |
| GET | `/api/invoices/:id` | Admin, Secretary | Get invoice details |
| POST | `/api/invoices` | Secretary | Create invoice |
| PATCH | `/api/invoices/:id` | Secretary | Update invoice |
| PATCH | `/api/invoices/:id/pay` | Secretary | Record payment |
| PATCH | `/api/invoices/:id/cancel` | Secretary | Cancel invoice |
| DELETE | `/api/invoices/:id` | Secretary | Delete pending invoice |

---

## Summary

This implementation guide provides a complete blueprint for building a medical office management SaaS:

1. **Multi-tenant isolation**: Each medical office operates independently
2. **Role-based access**: Doctor (Admin) handles medical tasks, Secretary handles administrative
3. **Three core modules**: Patients, Appointments, Billing
4. **Synchronized error codes**: Backend and frontend share localized error messages
5. **Layered architecture**: Clear separation between API, Service, Hooks, and Pages
6. **Type safety**: DTOs mirrored between backend and frontend
7. **French localization**: All user-facing messages in French

The architecture prioritizes simplicity and avoids over-engineering while maintaining the proven patterns from the existing codebase.

---

**Document Version**: 1.0
