-- Supabase Schema for PharmaFlow
-- Run in dashboard > SQL Editor

-- Enable uuid-ossp extension
create extension if not exists "uuid-ossp";

-- Tokens
create table tokens (
  id uuid primary key default uuid_generate_v4(),
  number integer not null,
  patient_name text not null,
  type text check (type in ('op
