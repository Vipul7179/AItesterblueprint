-- Migration 003: Private Supabase Storage Bucket & Policies for Resumes

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  5242880, -- 5 MB limit
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

-- Storage object policies: path must start with "<auth.uid()>/..."
create policy "resumes_storage_select_own"
  on storage.objects for select
  using (
    bucket_id = 'resumes'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes_storage_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'resumes'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes_storage_update_own"
  on storage.objects for update
  using (
    bucket_id = 'resumes'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'resumes'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes_storage_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'resumes'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );
