import { createApi } from '@reduxjs/toolkit/query/react'
import type { BuilderProject } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'

type CreateProjectRequest = Omit<BuilderProject, 'id' | 'createdAt' | 'updatedAt' | 'status'>
type UpdateProjectRequest = Partial<Omit<BuilderProject, 'id' | 'createdAt'>> & { id: string }

export const builderApi = createApi({
  reducerPath: 'builderApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'getProjects' && method === 'GET') {
        const { featured, status } = body as { featured?: boolean; status?: string }

        let query = supabase
          .from('projects')
          .select('*')
          .order('featured', { ascending: false })
          .order('created_at', { ascending: false })

        if (featured !== undefined) query = query.eq('featured', featured)
        if (status) query = query.eq('status', status)
        else query = query.eq('status', 'upcoming')

        const { data, error } = await query
        if (error) throw error

        return { data: data as BuilderProject[] }
      }

      if (url === 'getProject' && method === 'GET') {
        const id = body as string
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (!data) throw new Error('Project not found')

        return { data: data as BuilderProject }
      }

      if (url === 'getMyProjects' && method === 'GET') {
        const builderId = body as string
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('user_id', builderId)
          .order('created_at', { ascending: false })

        if (error) throw error
        return { data: data as BuilderProject[] }
      }

      if (url === 'createProject' && method === 'POST') {
        const payload = body as CreateProjectRequest
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('User not authenticated')

        const projectData = {
          ...payload,
          user_id: user.id,
          status: 'upcoming',
        }

        const { data, error } = await supabase
          .from('projects')
          .insert(projectData)
          .select()
          .single()

        if (error) throw error
        return { data: data as BuilderProject }
      }

      if (url === 'updateProject' && method === 'PATCH') {
        const { id, ...rest } = body as UpdateProjectRequest
        const { data, error } = await supabase
          .from('projects')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as BuilderProject }
      }

      if (url === 'deleteProject' && method === 'DELETE') {
        const id = body as string
        const { error } = await supabase
          .from('projects')
          .delete()
          .eq('id', id)

        if (error) throw error
        return { data: { success: true } }
      }

      if (url === 'uploadProjectImage' && method === 'POST') {
        const { uri, projectId } = body as { uri: string; projectId: string }
        const filename = `projects/${projectId}/${Date.now()}.jpg`

        // For now, return a placeholder URL - Supabase Storage setup needed
        const url = `https://alohabvrwqludkbsheay.supabase.co/storage/v1/object/public/projects/${filename}`

        return { data: { url } }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    getProjects: builder.query<BuilderProject[], { featured?: boolean; status?: string }>({
      query: (body) => ({ url: 'getProjects', method: 'GET', body }),
      providesTags: ['Projects'],
    }),
    getProject: builder.query<BuilderProject, string>({
      query: (id) => ({ url: 'getProject', method: 'GET', body: id }),
      providesTags: (result, error, id) => [{ type: 'Projects', id }],
    }),
    getMyProjects: builder.query<BuilderProject[], string>({
      query: (builderId) => ({ url: 'getMyProjects', method: 'GET', body: builderId }),
      providesTags: ['Projects'],
    }),
    createProject: builder.mutation<BuilderProject, CreateProjectRequest>({
      query: (body) => ({ url: 'createProject', method: 'POST', body }),
      invalidatesTags: ['Projects'],
    }),
    updateProject: builder.mutation<BuilderProject, UpdateProjectRequest>({
      query: (body) => ({ url: 'updateProject', method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Projects', id }, 'Projects'],
    }),
    deleteProject: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: 'deleteProject', method: 'DELETE', body: id }),
      invalidatesTags: ['Projects'],
    }),
    uploadProjectImage: builder.mutation<{ url: string }, { uri: string; projectId: string }>({
      query: (body) => ({ url: 'uploadProjectImage', method: 'POST', body }),
    }),
  }),
  tagTypes: ['Projects'],
})

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useGetMyProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUploadProjectImageMutation,
} = builderApi

