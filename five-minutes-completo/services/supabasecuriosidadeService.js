// Busca o perfil do usuario autenticado (com fallback para testes isolados)
export async function buscarUsuarioAtual() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Se não houver sessão ativa no navegador (teste isolado), usa o ID de teste
  const authId = user ? user.id : '8fba0f9f-9b69-4b1c-894c-2e42271e4fda';

  const { data, error } = await supabase
    .from('tb_usuarios')
    .select('cd_usuario, nm_usuario, ds_email_usuario, ds_materia_usuario')
    .eq('auth_user_id', authId)
    .maybeSingle(); // <--- Trocamos .single() por .maybeSingle() para não dar erro se o usuário ainda não existir na tabela

  if (error) {
    console.log('Aviso ao buscar perfil do usuário:', error.message);
    return null;
  }

  return data;
}

// Busca as preferências do usuário
export async function buscarPreferenciasUsuario(idUsuario) {
  const { data, error } = await supabase
    .from('tb_preferencias_usuario')
    .select('ds_assunto')
    .eq('id_usuario', idUsuario);

  if (error) {
    console.log('Aviso ao buscar preferências:', error.message);
    return [];
  }

  return data.map((item) => item.ds_assunto);
}

// Busca todas as publicações dos usuários
export async function buscarPublicacoes() {
  const { data, error } = await supabase
    .from('tb_publicacoes')
    .select(
      `
        cd_publicacao,
        nm_titulo,
        ds_conteudo_texto,
        dt_publicacao,
        ds_video_publicacao,
        id_usuario,
        tb_usuarios (
          nm_usuario
        )
      `
    )
    .order('dt_publicacao', { ascending: false });

  if (error) {
    console.log('Aviso ao buscar publicações:', error.message);
    return [];
  }

  return data;
}